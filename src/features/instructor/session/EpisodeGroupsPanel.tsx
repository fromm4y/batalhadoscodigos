import { useEffect, useState } from 'react';
import { ComicButton, ComicPanel, cn } from '@/components/comic';
import { loadEpisode } from '@/content/episodes';
import { nextInSeason, seasonEpisodes } from '@/content/season';
import { epLabel } from './epLabel';
import type { Episode } from '@/content/types';
import { resolveChallenge } from '@/engine/challenges';
import { finishedTeams, groupByEpisode, groupPhase } from '@/engine/episodeSwitch';
import { currentStage, needsTransmission } from '@/engine/progress';
import { useSeasonOrder } from '@/features/game/useEpisodeHook';
import type { Level, Phase, PlayerDoc, SessionDoc, TeamDoc } from '@/types/domain';
import type { WithId } from '../data';
import { markGroupHeard, moveTeamToEpisode, setGroupPhase } from './episodeOps';
import type { Ctx } from './matchOps';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'planning', label: 'Planejamento' },
  { id: 'locks', label: 'Cadeados' },
  { id: 'vault', label: 'Cofre' },
  { id: 'end', label: 'Fim' },
];

/**
 * Trocar de episódio na mesma sessão (pedido da May, 30/11): quem terminou o episódio passa
 * para o próximo, e cada grupo em outro episódio tem as próprias fases (RN-05) e a própria pista.
 */
export function EpisodeGroupsPanel({
  ctx,
  session,
  level,
  players,
  teams,
}: {
  ctx: Ctx;
  session: SessionDoc;
  level: Level | null;
  players: WithId<PlayerDoc>[];
  teams: WithId<TeamDoc>[];
}) {
  const order = useSeasonOrder('instructor');
  const ids = seasonEpisodes(order).map((e) => e.id);
  const groups = groupByEpisode(players, session.episodeId, ids);
  const [episodes, setEpisodes] = useState<Record<string, Episode>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const name = (teamId: string) => teams.find((t) => t.id === teamId)?.cityName ?? 'dupla';
  const extra = { level, seasonEpisodes: ids };

  const groupKey = groups.map((g) => g.episodeId).join(',');
  useEffect(() => {
    for (const ep of groupKey.split(',').filter(Boolean)) {
      if (episodes[ep]) continue;
      void loadEpisode(ep).then((e) => e && setEpisodes((m) => ({ ...m, [ep]: e })));
    }
    // carrega só os episódios que apareceram
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupKey]);

  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
    } catch (err) {
      console.error('[episodios]', err);
      setMsg({ ok: false, text: 'Não deu certo. Tente de novo.' });
    } finally {
      setBusy(false);
    }
  }

  async function moveAll(teamIds: string[], target: string) {
    for (const t of teamIds) await moveTeamToEpisode(ctx, t, target, extra);
  }

  return (
    <ComicPanel caption="📺 Episódios na sessão" tone="graphite" className="pt-8">
      <p className="mb-3 font-type text-sm text-mist">
        Quem terminou pode seguir para o próximo episódio enquanto a turma continua. Cada grupo tem
        as próprias fases: nada abre sem você.
      </p>
      <div className="flex flex-col gap-4">
        {groups.map((g) => {
          const isClass = g.episodeId === session.episodeId;
          const ep = episodes[g.episodeId];
          const next = nextInSeason(order, g.episodeId);
          const done = finishedTeams(g.players).map((p) => p.teamId);
          const phase = isClass ? session.phase : groupPhase(g.players);
          const teamIds = g.players.map((p) => p.teamId);
          const waiting =
            !isClass && ep && level
              ? g.players.filter((p) => {
                  if (!p.side || p.progress.heardTransmission) return false;
                  const st = currentStage(p.phaseOverride ?? session.phase, p.progress);
                  return (
                    st.kind === 'challenge' &&
                    needsTransmission(resolveChallenge(ep, p.side, level, st.slot, st.step))
                  );
                })
              : [];
          return (
            <section
              key={g.episodeId}
              aria-label={epLabel(g.episodeId)}
              className={cn(
                'flex flex-col gap-2 rounded-sm border-2 p-3',
                isClass ? 'border-graphite-light' : 'border-brass bg-brass/10',
              )}
            >
              <p className="font-heist text-xl tracking-wider text-paper">
                {epLabel(g.episodeId)}{' '}
                <span className="font-type text-sm tracking-normal text-mist">
                  · {g.players.length} dupla(s){isClass ? ' · a turma' : ''}
                </span>
              </p>
              {!isClass && (
                <>
                  <p className="font-type text-xs text-mist">
                    {g.players.map((p) => name(p.teamId)).join(', ')}
                  </p>
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Fase do grupo">
                    {PHASES.map((ph) => (
                      <button
                        key={ph.id}
                        type="button"
                        disabled={busy || !ep}
                        aria-pressed={phase === ph.id}
                        onClick={() =>
                          ep &&
                          void run(
                            () => setGroupPhase(ctx, ep, teamIds, ph.id, extra),
                            `${epLabel(g.episodeId)}: ${ph.label} liberado.`,
                          )
                        }
                        className={cn(
                          'min-h-11 flex-1 cursor-pointer border-2 border-ink px-2 pt-1 font-heist text-base tracking-wide disabled:cursor-wait disabled:opacity-60',
                          phase === ph.id ? 'bg-brass text-ink glow-brass' : 'bg-paper text-ink',
                        )}
                      >
                        {ph.label}
                      </button>
                    ))}
                  </div>
                  {phase === null && (
                    <p className="font-type text-xs text-mist">
                      As duplas estão em fases diferentes: clique numa fase para alinhar o grupo.
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/instrutor/roteiro/${g.episodeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brass underline"
                    >
                      📜 Roteiro deste episódio
                    </a>
                    {waiting.length > 0 && (
                      <ComicButton
                        variant="paper"
                        icon="📻"
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () =>
                              markGroupHeard(
                                ctx,
                                waiting.map((p) => p.teamId),
                              ),
                            'Pista liberada para o grupo.',
                          )
                        }
                      >
                        Já falei a pista ({waiting.length} esperando)
                      </ComicButton>
                    )}
                  </div>
                </>
              )}
              {next && done.length > 0 && (
                <ComicButton
                  variant="red"
                  icon="🚀"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => moveAll(done, next),
                      `${done.length} dupla(s) foram para o ${epLabel(next)}. Libere as fases do grupo novo abaixo.`,
                    )
                  }
                >
                  Passar quem abriu o Cofre ({done.length}) para o {epLabel(next)}
                </ComicButton>
              )}
              {isClass && done.length === 0 && (
                <p className="font-type text-xs text-mist">
                  Quando alguém abrir o Cofre, aparece aqui o botão para passar para o próximo
                  episódio. Uma dupla de cada vez: clique nela → "Episódio desta dupla".
                </p>
              )}
            </section>
          );
        })}
      </div>
      {msg && (
        <p
          role={msg.ok ? 'status' : 'alert'}
          className={cn('mt-3 font-bold', msg.ok ? 'text-success' : 'text-alert')}
        >
          {msg.text}
        </p>
      )}
    </ComicPanel>
  );
}
