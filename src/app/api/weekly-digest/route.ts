/**
 * P2-2: cron săptămânal (luni dimineața) — digest pe email pentru părinții
 * care au activat opțiunea (weekly_email_opt_in). TOTAL OPȚIONAL:
 * - fără CRON_SECRET → răspunde not_configured (cronul rămâne oprit);
 * - fără SUPABASE_SERVICE_ROLE_KEY sau RESEND_API_KEY → not_configured;
 * - fără copii asociați sau fără date → nu se trimite nimic (onest).
 * Emailul conține aceleași rânduri declarative ca panoul din aplicație.
 */
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { buildDigest } from '../../../lib/weeklyDigest';

export const dynamic = 'force-dynamic';

const DAY_MS = 24 * 60 * 60 * 1000;

interface DailyRow {
  day: string;
  plays: number;
  records: number;
  stars_earned: number;
}
interface RecentRow {
  game_id: string;
  level: number;
  score: number;
  is_record: boolean;
  played_at: string;
}

function digestLinesFor(daily: DailyRow[], recent: RecentRow[], now: number) {
  // Aceleași definiții ca în aplicație: ultimele 7 zile din daily + recent.
  const dailyMap = daily.map((d) => ({
    day: d.day,
    plays: d.plays || 0,
    records: d.records || 0,
    starsEarned: d.stars_earned || 0,
    bestByGame: {},
  }));
  return buildDigest(
    {
      daily: dailyMap as never,
      recent: recent.map((r) => ({ at: new Date(r.played_at).getTime(), gameId: r.game_id })),
    },
    (s: string) => s, // textele-cheie sunt deja în română (limitare documentată)
    now,
  );
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!secret || !serviceKey || !resendKey) {
    return NextResponse.json({ ok: false, reason: 'not_configured' }, { status: 501 });
  }
  const auth = req.headers.get('authorization') || '';
  if (auth !== `Bearer ${secret}` && req.headers.get('x-vercel-cron') !== '1') {
    return NextResponse.json({ ok: false, reason: 'unauthorized' }, { status: 401 });
  }

  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: optIns, error: optErr } = await supa
    .from('parent_settings')
    .select('parent_id, weekly_email_opt_in')
    .eq('weekly_email_opt_in', true);
  if (optErr) return NextResponse.json({ ok: false, reason: optErr.message }, { status: 500 });

  const now = Date.now();
  const since = new Date(now - 7 * DAY_MS).toISOString();
  let sent = 0;

  for (const row of optIns ?? []) {
    const parent_id = String(row.parent_id);
    // copiii asociați
    const { data: links } = await supa
      .from('parent_links')
      .select('child_id')
      .eq('parent_id', parent_id);
    const childIds = (links ?? []).map((l) => String(l.child_id));
    if (childIds.length === 0) continue;

    const blocks: string[] = [];
    for (const childId of childIds) {
      const [{ data: prof }, { data: daily }, { data: recent }] = await Promise.all([
        supa.from('profiles').select('name').eq('id', childId).maybeSingle(),
        supa.from('user_daily_stats').select('day, plays, records, stars_earned').eq('user_id', childId).gte('day', since.slice(0, 10)),
        supa.from('user_recent_plays').select('game_id, level, score, is_record, played_at').eq('user_id', childId).order('played_at', { ascending: false }).limit(20),
      ]);
      const summary = digestLinesFor((daily ?? []) as DailyRow[], (recent ?? []) as RecentRow[], now);
      const name = (prof as { name?: string } | null)?.name || 'copilul';
      blocks.push(
        `<h3 style="margin:16px 0 4px">${name}</h3><p style="margin:0 0 2px;color:#666">${summary.periodLabel}</p>` +
          summary.lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join('') +
          (summary.topGame ? `<p style="margin:2px 0">Cel mai jucat joc: ${summary.topGame}</p>` : ''),
      );
    }
    if (blocks.length === 0) continue;

    // adresa de email din auth
    const { data: userData } = await supa.auth.admin.getUserById(parent_id);
    const email = userData?.user?.email;
    if (!email) continue;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.DIGEST_FROM || 'Mintea Rapida <onboarding@resend.com>',
        to: [email],
        subject: 'Sumarul săptămânii — Mintea Rapidă',
        html:
          `<p style="font-family:sans-serif">Sumar declarativ al săptămânii (date, fără interpretare).</p>` +
          blocks.join('') +
          `<p style="font-family:sans-serif;color:#888;font-size:12px">Opriți oricând din Zona Părintelui → Setări parentale.</p>`,
      }),
    });
    if (res.ok) sent += 1;
  }

  return NextResponse.json({ ok: true, sent });
}
