import { SEASON } from '@/content/season';

/** "Ep. 2 — Enigma" (ou o id, se o episódio não existir). */
export const epLabel = (id: string) => {
  const e = SEASON.find((x) => x.id === id);
  return e ? `Ep. ${e.number} — ${e.title}` : id;
};
