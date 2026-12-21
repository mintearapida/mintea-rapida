/**
 * P2-1: familia — legături părinte↔copii (1-N). Contul de părinte (adult,
 * creat prin WhatsApp, ca orice cont) se asociază cu copiii folosind codul
 * lor de vizualizare; legătura e persistentă până la eliminare. Accesul la
 * raportul unui copil există DOAR cu legătură validă (verificat pe server).
 */
import { sb } from './supabase';
import { hashViewCode, type ResolvedReport } from './viewCode';

export interface ChildBrief {
  id: string;
  name: string | null;
}

export async function listChildren(): Promise<ChildBrief[]> {
  if (!sb) return [];
  const { data, error } = await sb.rpc('mr_children');
  if (error || !Array.isArray(data)) return [];
  return data as ChildBrief[];
}

/** Leagă un copil după codul lui de vizualizare → datele lui sau null (cod invalid). */
export async function linkChild(code: string): Promise<ChildBrief | null> {
  if (!sb) return null;
  const p_code_hash = await hashViewCode(code);
  const { data, error } = await sb.rpc('mr_link_child', { p_code_hash });
  if (error || !data) return null;
  return data as ChildBrief;
}

export async function unlinkChild(childId: string): Promise<void> {
  if (!sb) return;
  await sb.rpc('mr_unlink_child', { p_child: childId });
}

/** Raportul unui copil asociat (sau propriu) — null dacă nu există legătură. */
export async function childReport(childId: string): Promise<ResolvedReport | null> {
  if (!sb) return null;
  const { data, error } = await sb.rpc('mr_child_report', { p_child: childId });
  if (error || !data) return null;
  return data as ResolvedReport;
}
