import { useState } from 'react';
import { ComicButton, ComicPanel, cn } from '@/components/comic';
import { nextInSeason, seasonEpisodes } from '@/content/season';
import type { Episode } from '@/content/types';
import { resolveChallenge } from '@/engine/challenges';
import { finishedTeams, groupPhase } from '@/engine/episodeSwitch';
import { currentStage, needsTransmission, spokenClueFor } from '@/engine/progress';
import { useSeasonOrder } from '@/features/game/useEpisodeHook';
import type { Level, Phase, PlayerDoc, SessionDoc, TeamDoc } from '@/types/domain';
import type { WithId } from '../data';
import { epLabel } from './epLabel';
import { markGroupHeard, moveTeams, setGroupPhase } from './episodeOps';
import type { Ctx } from './matchOps';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'planning', label: 'Planejamento' },
  { id: 'locks', label: 'Cadeados' },
  { id: 'vault', label: 'Cofre' },
  { id: 'end', label: 'Fim' },
];

/**
 * Controles de um grupo que está em outro episódio (30/11): fases próprias (RN-05), a pista
 * falada do episódio dele (a transmissão da turma não vale) e "passar para o próximo".
 */
export function GroupPanel({
  ctx,
  session,
  level,
  episode,
  players,
  teams,
}: {
  ctx: Ctx;
  session: SessionDoc;
  level: Level | null;
  episode: Episode | null;
  players: WithId<PlayerDoc>[];
  teams: WithId<TeamDoc>[];
}) {
  const order = useSeasonOrder('instructor');
  const ids = seasonEpisodes(order).map((e) => e.id);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const episodeId = players[0]?.episodeOverride ?? episode?.id ?? '';
  const phase = groupPhase(players);
  const teamIds = players.map((p) => p.teamId);
  const next = nextInSeason(order, episodeId);
  const done = finishedTeams(players).map((p) => p.teamId);
  const extra = { level, seasonEpisodes: ids };
  const name = (id: string) => teams.find((t) => t.id === id)?.cityName ?? 'dupla';
  const waiting =
    episode && level
      ? players.filter((p) => {
          if (!p.side || p.progress.heardTransmission) return false;
          const st = currentStage(p.phaseOverride ?? session.phase, p.progress);
          return (
            st.kind === 'challenge' &&
            needsTransmission(resolveChallenge(episode, p.side, level, st.slot, st.step))
          );
        })
      : [];
  const clues = episode && level ? episode.narratorScript.spokenClues[level] : [];

  async function run(fn: () => Promise<string | void>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      const text = await fn();
      setMsg({ ok: true, text: text || ok });
    } catch (err) {
      console.error('[grupo]', err);
      setMsg({ ok: false, text: 'Não deu certo. Tente de novo.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ComicPanel caption={`Fases · ${epLabel(episodeId)}`} tone="graphite" className="pt-8">
      <p className="mb-2 font-type text-sm text-mist">
        {players.length} dupla(s): {players.map((p) => name(p.teamId)).join(', ')}
      </p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Fase do grupo">
        {PHASES.map((ph) => (
          <button
            key={ph.id}
            type="button"
            disabled={busy || !episode}
            aria-pressed={phase === ph.id}
            onClick={() =>
              episode &&
              void run(
                () => setGroupPhase(ctx, episode, teamIds, ph.id, extra),
                `${ph.label} liberado para o grupo.`,
              )
            }
            className={cn(
              'min-h-11 flex-1 cursor-pointer border-2 border-ink px-2 pt-1 font-heist text-lg tracking-wide disabled:cursor-wait disabled:opacity-60',
              phase === ph.id ? 'bg-brass text-ink glow-brass' : 'bg-paper text-ink',
            )}
          >
            {ph.label}
          </button>
        ))}
      </div>
      {phase === null && (
        <p className="mt-1 font-type text-xs text-mist">
          As duplas estão em fases diferentes: clique numa fase para alinhar o grupo.
        </p>
      )}

      <div className="mt-4 rounded-md border-2 border-dashed border-graphite-light p-3">
        <p className="mb-2 font-heist text-xl tracking-wider">
          🎧 {waiting.length} dupla(s) aguardando a pista falada
        </p>
        {clues.length > 0 && episode && level && (
          <ul className="mb-3 space-y-1 rounded-md bg-night/50 p-2 text-sm">
            {clues.map((c) => (
              <li key={c.challengeKey}>
                <span className="font-type text-mist">
                  {c.challengeKey.startsWith('red') ? 'Bando' : 'Piratas'}:
                </span>{' '}
                <strong>“{spokenClueFor(episode.narratorScript, level, c.challengeKey)}”</strong>
              </li>
            ))}
          </ul>
        )}
        <p className="mb-2 font-type text-xs text-mist">
          A transmissão da turma não vale para este grupo: fale a pista para eles e clique abaixo.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <ComicButton
            variant="red"
            icon="📻"
            disabled={busy || waiting.length === 0}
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
            Já falei a pista
          </ComicButton>
          <a
            href={`/instrutor/roteiro/${episodeId}`}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-brass underline"
          >
            📜 Roteiro deste episódio
          </a>
        </div>
      </div>

      {next && done.length > 0 && (
        <ComicButton
          variant="brass"
          icon="🚀"
          className="mt-4"
          disabled={busy}
          onClick={() =>
            void run(
              async () => {
                const promoted = await moveTeams(ctx, done, next, extra);
                if (promoted)
                  return `A turma toda está no ${epLabel(promoted)}: a sessão inteira mudou para ele.`;
              },
              `${done.length} dupla(s) foram para o ${epLabel(next)}.`,
            )
          }
        >
          Passar quem abriu o Cofre ({done.length}) para o {epLabel(next)}
        </ComicButton>
      )}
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
