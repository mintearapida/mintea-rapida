/**
 * P1-4: codul de vizualizare pentru părinte — read-only, expirabil (30 zile),
 * revocabil. Codul e generat pe dispozitiv; pe server ajunge DOAR hash-ul
 * SHA-256 (hex), deci codul în clar nu părăsește niciodată dispozitivele.
 * Rezolvarea (mr_resolve_view_code) întoarce raportul copilului pentru codul
 * valid — altfel null.
 */
import { sb } from './supabase';

/** Alfabet fără litere/cifre confuze (I, L, O, 0, 1). */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LEN = 12;

export function generateViewCode(): string {
  const bytes = new Uint8Array(CODE_LEN);
  globalThis.crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < CODE_LEN; i++) raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/** Forma canonică: fără spații/tireuri, majuscule. */
export function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export async function hashViewCode(code: string): Promise<string> {
  const data = new TextEncoder().encode(normalizeCode(code));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const VIEW_CODE_TTL_DAYS = 30;

/** Salvează (upsert) hash-ul codului propriu, cu expirare de 30 de zile. */
export async function saveViewCode(code: string): Promise<void> {
  if (!sb) throw new Error('offline');
  const code_hash = await hashViewCode(code);
  const expires_at = new Date(Date.now() + VIEW_CODE_TTL_DAYS * 86_400_000).toISOString();
  const { error } = await sb
    .from('parent_view_codes')
    .upsert({ code_hash, expires_at, revoked_at: null }, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
}

/** Revocă imediat codul activ (devenit inutilizabil la următoarea verificare). */
export async function revokeViewCode(): Promise<void> {
  if (!sb) throw new Error('offline');
  const { error } = await sb
    .from('parent_view_codes')
    .update({ revoked_at: new Date().toISOString() })
    .is('revoked_at', null);
  if (error) throw new Error(error.message);
}

export interface ViewCodeState {
  active: boolean;
  expiresAt: string | null;
}

export async function loadViewCodeState(): Promise<ViewCodeState> {
  if (!sb) return { active: false, expiresAt: null };
  const { data, error } = await sb
    .from('parent_view_codes')
    .select('expires_at, revoked_at')
    .limit(1)
    .maybeSingle();
  if (error || !data) return { active: false, expiresAt: null };
  const active = !data.revoked_at && new Date(data.expires_at).getTime() > Date.now();
  return { active, expiresAt: active ? data.expires_at : null };
}

export interface ResolvedReport {
  name: string | null;
  [key: string]: unknown;
}

/** Rezolvă un cod de vizualizare → raportul copilului sau null (invalid/expirat/revocat). */
export async function resolveViewCode(code: string): Promise<ResolvedReport | null> {
  if (!sb) return null;
  const p_code_hash = await hashViewCode(code);
  const { data, error } = await sb.rpc('mr_resolve_view_code', { p_code_hash });
  if (error || !data) return null;
  return data as ResolvedReport;
}
