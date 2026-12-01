import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatar/Avatar';
import { ComicPanel } from '@/components/comic';
import { ProgressTrail } from '@/components/game/ProgressTrail';
import { loadEpisode } from '@/content/episodes';
import { formatFirstNames } from '@/content/names';
import type { Episode } from '@/content/types';
import { effectiveEpisode } from '@/engine/episodeSwitch';
import { whereStopped } from '@/engine/whereStopped';
import { getFirebase } from '@/lib/firebase';
import type { Level, PlayerDoc, SessionDoc, TeamDoc } from '@/types/domain';
import type { WithId } from '../data';
import { epLabel } from '../session/epLabel';

type Last = { id: string; session: SessionDoc; players: PlayerDoc[] };

/**
 * Onde cada dupla parou na última aula (pedido da May, 01/12): a trilha e a frase de cada dupla,
 * para preparar a próxima aula (ou o "Continuar de onde pararam"). Lê uma vez ao abrir a página
 * (economia do Firebase: sem consulta periódica).
 */
export function LastStopPanel({
  uid,
  classId,
  level,
  teams,
}: {
  uid: string;
  classId: string;
  level: Level;
  teams: WithId<TeamDoc>[];
}) {
  const [last, setLast] = useState<Last | null | 'none'>(null);
  const [episodes, setEpisodes] = useState<Record<string, Episode>>({});

  useEffect(() => {
    let alive = true;
    void (async () => {
      const { db } = getFirebase();
      const snap = await getDocs(
        query(
          collection(db, 'sessions'),
          where('instructorId', '==', uid),
          where('classId', '==', classId),
        ),
      );
      const real = snap.docs
        .filter((d) => d.data().phase && d.data().phase !== 'lobby')
        .sort(
          (a, b) =>
            (b.data().createdAt?.toMillis?.() ?? 0) - (a.data().createdAt?.toMillis?.() ?? 0),
        );
      const top = real[0];
      if (!top) return alive && setLast('none');
      const players = (await getDocs(collection(db, 'sessions', top.id, 'players'))).docs.map(
        (d) => d.data() as PlayerDoc,
      );
      const session = top.data() as SessionDoc;
      const ids = [...new Set(players.map((p) => effectiveEpisode(p, session.episodeId)))];
      const eps = await Promise.all(ids.map((id) => loadEpisode(id)));
      if (!alive) return;
      setEpisodes(Object.fromEntries(eps.filter((e): e is Episode => !!e).map((e) => [e.id, e])));
      setLast({ id: top.id, session, players });
    })().catch(() => alive && setLast('none'));
    return () => {
      alive = false;
    };
  }, [uid, classId]);

  if (last === null) return null;
  if (last === 'none')
    return (
      <ComicPanel caption="📍 Onde cada dupla parou" tone="graphite" className="pt-8">
        <p className="font-type text-mist">Aparece aqui depois da primeira aula.</p>
      </ComicPanel>
    );

  const s = last.session;
  const when = s.createdAt?.toDate?.().toLocaleDateString('pt-BR') ?? '';
  const byTeam = new Map(last.players.map((p) => [p.teamId, p]));
  const rows = [...teams].sort((a, b) => a.cityName.localeCompare(b.cityName, 'pt-BR'));
  const missing = rows.filter((t) => !byTeam.has(t.id));

  return (
    <ComicPanel caption="📍 Onde cada dupla parou" tone="graphite" className="pt-8">
      <p className="mb-3 font-type text-sm text-mist">
        Última aula{when ? ` (${when})` : ''} · {epLabel(s.episodeId)}
        {s.status === 'open' ? ' · sessão ainda aberta' : ''}. Use "Continuar de onde pararam" ao
        abrir a próxima sessão do mesmo episódio.
      </p>
      <ul className="grid gap-2">
        {rows
          .filter((t) => byTeam.has(t.id))
          .map((t) => {
            const p = byTeam.get(t.id)!;
            const ep = effectiveEpisode(p, s.episodeId);
            const w = whereStopped(s.phase, p, episodes[ep] ?? null, level);
            return (
              <li
                key={t.id}
                className="flex items-start gap-3 rounded-md border-2 border-graphite-light bg-night/60 p-2"
              >
                <Avatar avatar={t.avatar} className="h-12 w-10 shrink-0" decorative />
                <div className="min-w-0 flex-1">
                  <p className="font-heist text-lg leading-none tracking-wider text-paper">
                    {t.cityName}
                    {t.firstNames?.length ? (
                      <span className="ml-2 font-type text-xs tracking-normal text-mist">
                        {formatFirstNames(t.firstNames)}
                      </span>
                    ) : null}
                    {ep !== s.episodeId && (
                      <span className="ml-2 font-type text-xs tracking-normal text-brass">
                        📺 {epLabel(ep).split(' — ')[0]}
                      </span>
                    )}
                  </p>
                  <ProgressTrail trail={w.trail} className="mt-1" />
                  <p className="mt-1 font-type text-sm leading-snug text-paper">📍 {w.headline}</p>
                  {w.detail && <p className="font-type text-xs text-mist">{w.detail}</p>}
                </div>
              </li>
            );
          })}
      </ul>
      {missing.length > 0 && (
        <p className="mt-3 font-type text-sm text-mist">
          Não vieram nessa aula: {missing.map((t) => t.cityName).join(', ')}.
        </p>
      )}
    </ComicPanel>
  );
}
