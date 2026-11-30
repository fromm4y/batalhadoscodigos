/**
 * Fichas que parecem da mesma dupla (30/11): mesmos primeiros nomes (em qualquer ordem) ou o
 * mesmo personagem-imagem. A ficha mais antiga é sugerida como a que FICA. Função pura.
 */
type T = {
  id: string;
  cityName: string;
  firstNames?: string[];
  avatar?: { character?: string };
  createdAt?: { toMillis?: () => number } | null;
};

export type DuplicateHint = { keepId: string; fromId: string; reason: string };

const nameKey = (n?: string[]) =>
  n?.length
    ? [...n]
        .map((x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())
        .sort()
        .join('+')
    : null;

export function duplicateHints(teams: readonly T[]): DuplicateHint[] {
  const out: DuplicateHint[] = [];
  const seen = new Set<string>();
  const age = (t: T) => t.createdAt?.toMillis?.() ?? 0;
  const groups = new Map<string, { reason: string; list: T[] }>();
  for (const t of teams) {
    const k = nameKey(t.firstNames);
    if (k) {
      const g = groups.get(`n:${k}`) ?? {
        reason: `mesmos nomes (${t.firstNames!.join(' e ')})`,
        list: [],
      };
      g.list.push(t);
      groups.set(`n:${k}`, g);
    }
    const c = t.avatar?.character;
    if (c) {
      const g = groups.get(`c:${c}`) ?? { reason: 'mesmo personagem', list: [] };
      g.list.push(t);
      groups.set(`c:${c}`, g);
    }
  }
  // nomes primeiro (pista mais forte), depois personagem
  const ordered = [...groups.entries()].sort(([a], [b]) => (a < b ? 1 : -1));
  for (const [, g] of ordered) {
    if (g.list.length < 2) continue;
    const [keep, ...rest] = [...g.list].sort((a, b) => age(a) - age(b));
    for (const r of rest) {
      const pair = [keep!.id, r.id].sort().join('|');
      if (seen.has(pair)) continue;
      seen.add(pair);
      const reason = g.reason.startsWith('mesmos nomes')
        ? `mesmos nomes (${keep!.firstNames!.join(' e ')})`
        : g.reason;
      out.push({ keepId: keep!.id, fromId: r.id, reason });
    }
  }
  return out;
}
