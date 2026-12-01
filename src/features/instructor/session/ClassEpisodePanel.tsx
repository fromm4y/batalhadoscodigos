import { useState } from 'react';
import { ComicButton, ComicPanel, cn } from '@/components/comic';
import { nextInSeason, seasonEpisodes } from '@/content/season';
import { finishedTeams, groupByEpisode, majorityEpisode } from '@/engine/episodeSwitch';
import { useSeasonOrder } from '@/features/game/useEpisodeHook';
import type { Level, PlayerDoc, SessionDoc } from '@/types/domain';
import type { WithId } from '../data';
import { epLabel } from './epLabel';
import { moveTeams, moveWholeClass, switchSessionEpisode } from './episodeOps';
import type { Ctx } from './matchOps';

/**
 * Trocar de episódio (30/11): quem abriu o Cofre segue para o próximo enquanto a turma continua;
 * ou a turma inteira muda de episódio e a sessão (fases, transmissão, alarme) muda junto.
 */
export function ClassEpisodePanel({
  ctx,
  session,
  level,
  players,
}: {
  ctx: Ctx;
  session: SessionDoc;
  level: Level | null;
  players: WithId<PlayerDoc>[];
}) {
  const order = useSeasonOrder('instructor');
  const ids = seasonEpisodes(order).map((e) => e.id);
  const extra = { level, seasonEpisodes: ids };
  const groups = groupByEpisode(players, session.episodeId, ids);
  const mine = groups.find((g) => g.episodeId === session.episodeId)?.players ?? [];
  const done = finishedTeams(mine).map((p) => p.teamId);
  const next = nextInSeason(order, session.episodeId);
  // 01/12: a sessão pode ir para qualquer episódio onde já há duplas (a maioria primeiro)
  const others = groups
    .filter((g) => g.episodeId !== session.episodeId)
    .sort((a, b) => b.players.length - a.players.length);
  const majority = majorityEpisode(players, session.episodeId);
  const targets = ids.filter((id) => id !== session.episodeId);
  const [target, setTarget] = useState(next ?? targets[0] ?? '');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(fn: () => Promise<string | void>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      const text = await fn();
      setMsg({ ok: true, text: text || ok });
    } catch (err) {
      console.error('[episodios]', err);
      setMsg({ ok: false, text: 'Não deu certo. Tente de novo.' });
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  }

  return (
    <ComicPanel caption="📺 Trocar de episódio" tone="graphite" className="pt-8">
      {others.length > 0 && (
        <div
          className={cn(
            'mb-4 rounded-md border-2 p-3',
            majority ? 'border-brass bg-brass/15' : 'border-graphite-light',
          )}
        >
          <p className="mb-2 font-bold text-paper">
            {majority
              ? `Ninguém ficou no ${epLabel(session.episodeId)}: mude a sessão para onde a turma está.`
              : 'Mudar a sessão para o episódio da maioria:'}
          </p>
          <div className="flex flex-col gap-2">
            {others.map((g) => (
              <ComicButton
                key={g.episodeId}
                variant={g.episodeId === majority ? 'brass' : 'paper'}
                icon="🎬"
                disabled={busy}
                onClick={() =>
                  void run(
                    () => switchSessionEpisode(ctx, g.episodeId).then(() => undefined),
                    `Pronto! A sessão agora é do ${epLabel(g.episodeId)}. Quem está em outro episódio continua onde estava.`,
                  )
                }
              >
                Sessão no {epLabel(g.episodeId)} ({g.players.length} dupla
                {g.players.length > 1 ? 's' : ''})
              </ComicButton>
            ))}
          </div>
          <p className="mt-2 font-type text-xs text-mist">
            Quem está em outro episódio (à frente ou atrás) continua exatamente onde está, com a
            fase dele.
          </p>
        </div>
      )}

      {next && done.length > 0 && (
        <ComicButton
          variant="red"
          icon="🚀"
          disabled={busy}
          className="mb-3"
          onClick={() =>
            void run(async () => {
              const promoted = await moveTeams(ctx, done, next, extra);
              return promoted
                ? `A turma toda foi para o ${epLabel(promoted)}: a sessão inteira mudou para ele.`
                : `${done.length} dupla(s) foram para o ${epLabel(next)}. Os controles delas aparecem na metade "Grupo".`;
            }, '')
          }
        >
          Passar quem abriu o Cofre ({done.length}) para o {epLabel(next)}
        </ComicButton>
      )}
      {others.length === 0 && done.length === 0 && (
        <p className="mb-3 font-type text-sm text-mist">
          Quando alguém abrir o Cofre, aparece aqui o botão para passar para o próximo episódio. Uma
          dupla de cada vez: clique nela → "Episódio desta dupla".
        </p>
      )}

      {targets.length > 0 && players.length > 0 && (
        <div className="flex flex-col gap-2 border-t-2 border-dashed border-graphite-light pt-3">
          <p className="font-type text-sm text-paper">A turma toda muda de episódio:</p>
          <select
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              setConfirm(false);
            }}
            aria-label="Episódio da turma toda"
            className="min-h-11 w-full border-[3px] border-ink bg-paper px-2 font-body text-base font-bold text-ink"
          >
            {targets.map((id) => (
              <option key={id} value={id}>
                {epLabel(id)}
              </option>
            ))}
          </select>
          {confirm ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-type text-sm text-mist">
                Passa só quem está atrás (com carta e selos do episódio que fecha). Quem já está
                nele ou mais à frente continua onde está.
              </span>
              <ComicButton
                variant="red"
                icon="🎬"
                disabled={busy}
                onClick={() =>
                  void run(
                    () => moveWholeClass(ctx, target, extra),
                    `A turma toda foi para o ${epLabel(target)}. Libere o planejamento quando quiser.`,
                  )
                }
              >
                Sim, mudar a turma
              </ComicButton>
              <ComicButton variant="graphite" onClick={() => setConfirm(false)}>
                Cancelar
              </ComicButton>
            </div>
          ) : (
            <ComicButton
              variant="paper"
              icon="🎬"
              disabled={busy || !target}
              onClick={() => setConfirm(true)}
            >
              Passar a turma toda
            </ComicButton>
          )}
        </div>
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
