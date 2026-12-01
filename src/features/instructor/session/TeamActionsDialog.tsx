import { formatFirstNames } from '@/content/names';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatar/Avatar';
import { ComicButton, cn } from '@/components/comic';
import type { Episode } from '@/content/types';
import { resolveChallenge } from '@/engine/challenges';
import { ABILITY_INFO } from '@/engine/match';
import { LEDGER_LABEL } from '@/features/game/ledgerLabels';
import { currentStage } from '@/engine/progress';
import type { Level, Phase, PlayerDoc, TeamDoc } from '@/types/domain';
import { useLedger, type WithId } from '../data';
import type { Ctx } from './matchOps';
import { giveAbility, giveFreeHint, givePoints, setPhaseOverride, setSide } from './sessionOps';
import { seasonEpisodes, nextInSeason } from '@/content/season';
import { effectiveEpisode, episodeNumber } from '@/engine/episodeSwitch';
import { useSeasonOrder } from '@/features/game/useEpisodeHook';
import { moveTeams } from './episodeOps';
import { epLabel } from './epLabel';

const PHASES: { id: Phase | 'turma'; label: string }[] = [
  { id: 'turma', label: 'Igual à turma' },
  { id: 'planning', label: 'Planejamento' },
  { id: 'locks', label: 'Cadeados' },
  { id: 'vault', label: 'Cofre' },
  { id: 'end', label: 'Fim' },
];

type Props = {
  ctx: Ctx;
  team: WithId<TeamDoc>;
  player: WithId<PlayerDoc>;
  episode: Episode | null;
  level: Level | null;
  onClose: () => void;
};

/** Ações por dupla (SPEC 9.3, RN-07, RN-14, RN-47). */
export function TeamActionsDialog({ ctx, team, player, episode, level, onClose }: Props) {
  const [delta, setDelta] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);
  const ledger = useLedger(ctx.session.classId, team.id);
  const entries = ledger.data
    .filter((e) => e.sessionId === ctx.sessionId)
    .sort((a, b) => (a.at?.toMillis() ?? 0) - (b.at?.toMillis() ?? 0));
  const phase = player.phaseOverride ?? ctx.session.phase;
  const stage = currentStage(phase, player.progress);
  const challenge =
    episode && level && player.side && stage.kind === 'challenge'
      ? resolveChallenge(episode, player.side, level, stage.slot, stage.step)
      : null;
  const canChangeSide =
    !player.episodeOverride && (ctx.session.phase === 'lobby' || ctx.session.phase === 'planning');
  // 30/11: passar a dupla para outro episódio (para frente; o da turma não entra na lista)
  const order = useSeasonOrder('instructor');
  const seasonIds = seasonEpisodes(order).map((e) => e.id);
  const current = effectiveEpisode(player, ctx.session.episodeId);
  const targets = seasonIds.filter((id) => id !== current && id !== ctx.session.episodeId);
  const [target, setTarget] = useState(() => nextInSeason(order, current) ?? targets[0] ?? '');
  const [confirmMove, setConfirmMove] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function run(fn: () => Promise<unknown>, ok: string) {
    setMsg(null);
    try {
      const text = await fn();
      // a ação pode devolver a própria mensagem (ex.: a habilidade sorteada)
      if (typeof text === 'string' && text) setMsg(text);
      else if (ok) setMsg(ok);
    } catch (err) {
      console.error('[painel]', err);
      setMsg('Não deu certo. Tente de novo.');
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-actions-title"
        className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 gap-6 overflow-y-auto rounded-sm border-[3px] border-ink bg-aged p-4 md:grid-cols-[1.1fr_1fr] md:p-6 text-ink shadow-comic"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar avatar={team.avatar} side={player.side} className="h-20 w-16" decorative />
            <div>
              <h2 id="team-actions-title" className="font-heist text-4xl tracking-wider">
                {team.cityName} · {team.pirateName}
                {team.firstNames?.length ? ` (${formatFirstNames(team.firstNames)})` : ''}
              </h2>
              <p className="font-type text-sm">
                {player.side === 'red'
                  ? '🎭 Bando'
                  : player.side === 'blue'
                    ? '⚓ Piratas'
                    : 'sem lado'}{' '}
                · total {team.totalPoints} · hoje {player.episodePoints}
              </p>
            </div>
          </div>

          <fieldset className="grid gap-2 border-2 border-dashed border-ink/40 p-3">
            <legend className="px-1 font-type text-sm uppercase">Pontos (ajuste manual)</legend>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Menos"
                onClick={() => setDelta((d) => d - 1)}
                className="h-11 w-11 cursor-pointer border-[3px] border-ink bg-paper font-heist text-2xl"
              >
                −
              </button>
              <span className="w-14 text-center font-heist text-3xl" aria-live="polite">
                {delta > 0 ? `+${delta}` : delta}
              </span>
              <button
                type="button"
                aria-label="Mais"
                onClick={() => setDelta((d) => d + 1)}
                className="h-11 w-11 cursor-pointer border-[3px] border-ink bg-paper font-heist text-2xl"
              >
                +
              </button>
              <ComicButton
                variant="brass"
                icon="✔"
                disabled={delta === 0}
                onClick={() =>
                  void run(
                    () => givePoints(ctx, team.id, delta),
                    `Pontos lançados (${delta > 0 ? '+' : ''}${delta}).`,
                  )
                }
              >
                Lançar
              </ComicButton>
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <ComicButton
              variant="paper"
              icon="💡"
              disabled={!challenge}
              title={challenge ? `No desafio "${challenge.title}"` : 'A dupla não está num desafio'}
              onClick={() =>
                challenge &&
                void run(
                  () => giveFreeHint(ctx.sessionId, team.id, challenge.key),
                  'Dica 1 entregue.',
                )
              }
            >
              Dar Dica 1
            </ComicButton>
            <ComicButton
              variant="paper"
              icon="🃏"
              disabled={!player.side}
              onClick={() =>
                void run(async () => {
                  const id = await giveAbility(ctx.sessionId, team.id);
                  if (!id) throw new Error('sem habilidade');
                  return `Habilidade entregue: ${ABILITY_INFO[id].name}.`;
                }, '')
              }
            >
              Dar habilidade
            </ComicButton>
          </div>

          <label className="grid gap-1">
            <span className="font-type text-sm uppercase">
              Fase só desta dupla (chegou atrasada / adiantar)
            </span>
            <select
              value={player.phaseOverride ?? 'turma'}
              onChange={(e) =>
                void run(
                  () =>
                    setPhaseOverride(
                      ctx.sessionId,
                      team.id,
                      e.target.value === 'turma' ? null : (e.target.value as Phase),
                    ),
                  'Fase da dupla atualizada.',
                )
              }
              className="min-h-11 border-[3px] border-ink bg-paper px-3 font-bold"
            >
              {PHASES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="grid gap-2 border-2 border-dashed border-ink/40 p-3">
            <legend className="px-1 font-type text-sm uppercase">📺 Episódio desta dupla</legend>
            <p className="text-sm">
              Agora: <strong>{epLabel(current)}</strong>
              {player.episodeOverride ? ' (diferente da turma)' : ' (o da turma)'}
            </p>
            {targets.length > 0 ? (
              <>
                <select
                  value={targets.includes(target) ? target : ''}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    setConfirmMove(false);
                  }}
                  className="min-h-11 border-[3px] border-ink bg-paper px-3 font-bold"
                  aria-label="Passar para o episódio"
                >
                  <option value="">Escolha o episódio...</option>
                  {targets.map((id) => (
                    <option key={id} value={id}>
                      {epLabel(id)}
                      {episodeNumber(id) < episodeNumber(current)
                        ? ' (voltar: recomeça do zero)'
                        : ''}
                    </option>
                  ))}
                </select>
                {confirmMove ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm">
                      Fecha o episódio atual (carta e selos) e começa o novo no planejamento.
                    </span>
                    <ComicButton
                      variant="red"
                      icon="🚀"
                      onClick={() =>
                        void run(
                          async () => {
                            const promoted = await moveTeams(ctx, [team.id], target, {
                              level,
                              seasonEpisodes: seasonIds,
                            });
                            setConfirmMove(false);
                            if (promoted)
                              return `A turma toda está no ${epLabel(promoted)}: a sessão inteira mudou para ele.`;
                          },
                          `Pronto! A dupla foi para o ${epLabel(target)}. Os controles dela aparecem na metade "Grupo" do painel.`,
                        )
                      }
                    >
                      Sim, passar
                    </ComicButton>
                    <ComicButton variant="paper" onClick={() => setConfirmMove(false)}>
                      Cancelar
                    </ComicButton>
                  </div>
                ) : (
                  <ComicButton
                    variant="brass"
                    icon="🚀"
                    disabled={!targets.includes(target)}
                    onClick={() => setConfirmMove(true)}
                    className="self-start"
                  >
                    Passar para este episódio
                  </ComicButton>
                )}
              </>
            ) : (
              <p className="text-sm">Não há outro episódio para frente nesta temporada.</p>
            )}
          </fieldset>

          {canChangeSide && (
            <div className="flex items-center gap-2">
              <span className="font-type text-sm uppercase">Lado:</span>
              {(['red', 'blue'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={player.side === s}
                  disabled={!!player.matchId}
                  onClick={() =>
                    void run(() => setSide(ctx.sessionId, team.id, s), 'Lado trocado.')
                  }
                  className={cn(
                    'min-h-11 cursor-pointer border-[3px] border-ink px-3 pt-1 font-heist text-xl disabled:cursor-not-allowed disabled:opacity-50',
                    player.side === s
                      ? s === 'red'
                        ? 'bg-bando text-paper'
                        : 'bg-piratas text-paper'
                      : 'bg-paper',
                  )}
                >
                  {s === 'red' ? '🎭 Bando' : '⚓ Piratas'}
                </button>
              ))}
              {player.matchId && (
                <span className="text-xs">(desfaça os confrontos para trocar)</span>
              )}
            </div>
          )}

          {msg && (
            <p role="status" className="font-bold">
              {msg}
            </p>
          )}
          <ComicButton variant="graphite" onClick={onClose} className="self-start">
            Fechar
          </ComicButton>
        </div>

        <section aria-label="Extrato desta sessão">
          <h3 className="mb-2 font-type text-sm uppercase">Extrato desta aula</h3>
          {entries.length === 0 ? (
            <p className="text-sm">Nenhum ponto ainda.</p>
          ) : (
            <ol className="grid gap-1">
              {entries.map((e) => (
                <li key={e.id} className="flex justify-between border-b border-ink/20 py-1 text-sm">
                  <span>{LEDGER_LABEL[e.reason] ?? e.reason}</span>
                  <strong className={e.delta < 0 ? 'text-bando-dark' : 'text-success'}>
                    {e.delta > 0 ? '+' : ''}
                    {e.delta}
                  </strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </motion.div>
  );
}
