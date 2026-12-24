// Qualidade do 3D: escolhe sozinho conforme o aparelho e lembra se a última tentativa travou.
export type Qualidade = 'leve' | 'media' | 'alta';
export type Preferencia = Qualidade | 'auto';
const PREF = 'corpus-qualidade', ABRINDO = 'corpus-abrindo', TETO = 'corpus-teto';
const ler = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravar = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* modo privado */ } };

export const NOMES: Record<Preferencia, string> = { auto: 'Automática', leve: 'Leve', media: 'Média', alta: 'Máxima' };
export const preferencia = (): Preferencia => { const p = ler(PREF); return p === 'leve' || p === 'media' || p === 'alta' ? p : 'auto'; };
export const setPreferencia = (p: Preferencia) => { gravar(PREF, p === 'auto' ? null : p); gravar(TETO, null); gravar(ABRINDO, null); };

// Se a marca "abrindo" sobrou da visita anterior, a página morreu no meio do carregamento.
let travou = ler(ABRINDO) !== null;
if (travou) { gravar(TETO, 'leve'); gravar(ABRINDO, null); }
export const travouAntes = () => travou;

function automatica(): Qualidade {
  if (ler(TETO) === 'leve') return 'leve';
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const mem = nav.deviceMemory ?? 0, nucleos = nav.hardwareConcurrency ?? 4;
  if (nav.connection?.saveData) return 'leve';
  if (matchMedia('(pointer: coarse)').matches || innerWidth < 768) return mem >= 8 && nucleos >= 8 ? 'media' : 'leve';
  return mem >= 8 && nucleos >= 8 ? 'alta' : 'media';
}
/** Preferência manual vence, menos quando a última tentativa travou o aparelho. */
export const qualidade = (): Qualidade => { const p = preferencia(); return ler(TETO) === 'leve' ? 'leve' : p === 'auto' ? automatica() : p; };

export const marcarAbrindo = (on: boolean) => gravar(ABRINDO, on ? '1' : null);
export const limitarAoLeve = () => gravar(TETO, 'leve');
addEventListener('pagehide', () => marcarAbrindo(false));
