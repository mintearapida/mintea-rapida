// P85 — curățarea datelor locale după ștergerea contului.
// Șterge tot ce aparține contului sau progresului de pe dispozitiv. Preferințele neidentificatoare
// (limba, tema, sunetul, vibrația) rămân, ca să nu schimbe aspectul aplicației pentru ceilalți.
export const ACCOUNT_LOCAL_KEYS = [
  'mr_offline_queue', // operații către contul șters, care nu trebuie retrimise
  'mr_course_math', // progresul cursului de matematică de pe acest dispozitiv
  'mr_duel_stats', // statistici de duel
  'mr_challenge', // provocarea salvată
  'mr_children', // legături cu copiii (cache)
  'mr_child_report', // raport copil (cache)
  'mr_guest', // cele mai bune scoruri locale
  'mr_prog_guest', // progres local
] as const;

export function clearAccountLocalData(): void {
  for (const key of ACCOUNT_LOCAL_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // stocare indisponibilă: nu există ce șterge
    }
  }
}
