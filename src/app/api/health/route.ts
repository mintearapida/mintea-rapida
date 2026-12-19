export const dynamic = "force-dynamic";

/**
 * Health check:
 * - cu DATABASE_URL real → ping direct pe Postgres (drizzle);
 * - fără el (sau placeholder) → verificare prin Supabase PostgREST.
 *
 * Răspunsul descrie starea aplicației și a bazei separat: aplicația rămâne
 * funcțională și fără bază (funcții locale pentru vizitatori — vezi AUDIT.md),
 * deci o bază neatinsă nu invalidează serviciul, ci se raportează la `database`.
 */
export async function GET() {
  const dbUrl = process.env.DATABASE_URL ?? "";
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  if (!base || !key) {
    return Response.json(
      { ok: false, database: "skipped", reason: "lipsesc NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY" },
      { status: 500 },
    );
  }

  const usablePg = dbUrl.startsWith("postgresql://") && !dbUrl.includes("placeholder");

  if (usablePg) {
    try {
      // import dinamic: @/db cere DATABASE_URL la încărcare — doar acum chiar e nevoie de el
      const { db } = await import("@/db");
      const { sql } = await import("drizzle-orm");
      await db.execute(sql`select 1`);
      return Response.json({ ok: true, database: "ok", via: "postgres" });
    } catch {
      return Response.json({ ok: true, database: "unreachable", via: "postgres" });
    }
  }

  try {
    const res = await fetch(`${base}/rest/v1/`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    const reachable = res.ok || res.status === 401;
    return Response.json({
      ok: true,
      database: reachable ? "ok" : "unreachable",
      via: "rest",
    });
  } catch {
    return Response.json({ ok: true, database: "unreachable", via: "rest" });
  }
}
