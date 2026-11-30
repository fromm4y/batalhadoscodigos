import { useState } from 'react';
import { ComicButton, ComicPanel } from '@/components/comic';
import { postAsInstructor } from '@/lib/api';

type SourceClass = { id: string; name: string; teams: number; archived: boolean };

/**
 * Banco reserva ↔ principal (23/11 → 30/11): a admin vê as turmas do OUTRO banco e traz só as
 * que quiser (ou todas). MESCLA: nada daqui é apagado e a dupla que jogou nos dois soma os pontos
 * sem contar duas vezes. A origem é a chave `FIREBASE_SOURCE_SERVICE_ACCOUNT_JSON` na Vercel.
 */
export function ImportPanel() {
  const [classes, setClasses] = useState<SourceClass[] | null>(null);
  const [from, setFrom] = useState('');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function list() {
    setBusy(true);
    setMsg(null);
    const r = await postAsInstructor<{ from: string; classes: SourceClass[] }>(
      '/api/admin-import',
      { action: 'list' },
    );
    setBusy(false);
    if (r.ok) {
      setClasses(r.classes);
      setFrom(r.from);
      setPicked(new Set());
    } else setMsg({ ok: false, text: r.error });
  }

  async function run(all: boolean) {
    setBusy(true);
    setMsg(null);
    const r = await postAsInstructor<{ from: string; docs: number; unmapped: string[] }>(
      '/api/admin-import',
      { confirm: typed.trim().toUpperCase(), ...(all ? {} : { classIds: [...picked] }) },
    );
    setBusy(false);
    setTyped('');
    setMsg(
      r.ok
        ? {
            ok: true,
            text:
              `Pronto! ${all ? 'O banco inteiro' : `${picked.size} turma(s)`} mesclado(s): ${r.docs} registro(s) vieram de "${r.from}".` +
              (r.unmapped.length
                ? ` Ainda não entraram neste site: ${r.unmapped.join(', ')}. As turmas delas ganham a dona depois que elas entrarem uma vez e você trouxer de novo.`
                : ''),
          }
        : { ok: false, text: r.error },
    );
  }

  const ready = typed.trim().toUpperCase() === 'COPIAR';
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  };

  return (
    <ComicPanel caption="📦 Trazer turmas do outro banco" tone="graphite" className="pt-8">
      <ul className="mb-3 list-disc space-y-1 pl-5 font-type text-sm text-mist">
        <li>
          <strong className="text-paper">Mescla</strong> turmas, duplas, PINs, pontos, cartas, selos
          e sessões com as deste site. Nada daqui é apagado; a dupla que jogou nos dois bancos soma
          os pontos sem contar duas vezes.
        </li>
        <li>
          Antes: cada Narradora entra <strong className="text-paper">uma vez</strong> neste site
          (para as turmas virem com a dona certa).
        </li>
        <li>Use fora do horário de aula: leva até 1 minuto.</li>
      </ul>

      {!classes ? (
        <ComicButton variant="paper" icon="🔎" disabled={busy} onClick={() => void list()}>
          {busy ? 'Procurando...' : 'Ver turmas do outro banco'}
        </ComicButton>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="font-type text-sm text-paper">
            Turmas em <strong>{from}</strong> ({classes.length}). Marque as que quer trazer:
          </p>
          <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto pr-1" aria-label="Turmas">
            {classes.map((c) => (
              <li key={c.id}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border-2 border-graphite-light bg-night/60 px-3 font-type text-paper hover:border-brass">
                  <input
                    type="checkbox"
                    className="h-5 w-5"
                    checked={picked.has(c.id)}
                    onChange={() => toggle(c.id)}
                  />
                  <span className="flex-1 font-bold">{c.name}</span>
                  <span className="text-sm text-mist">
                    {c.teams} dupla(s){c.archived ? ' · arquivada' : ''}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <label className="font-type text-paper">
              Digite <strong>COPIAR</strong>:{' '}
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                disabled={busy}
                className="ml-1 min-h-11 w-32 border-[3px] border-ink bg-paper px-2 font-heist text-xl tracking-wider text-ink"
              />
            </label>
            <ComicButton
              variant="red"
              icon="📦"
              disabled={busy || !ready || picked.size === 0}
              onClick={() => void run(false)}
            >
              {busy ? 'Trazendo...' : `Trazer ${picked.size || ''} marcada(s)`}
            </ComicButton>
            <ComicButton
              variant="graphite"
              disabled={busy || !ready}
              onClick={() => void run(true)}
            >
              Trazer tudo
            </ComicButton>
          </div>
        </div>
      )}
      {msg && (
        <p
          role={msg.ok ? 'status' : 'alert'}
          className={`mt-3 font-bold ${msg.ok ? 'text-success' : 'text-alert'}`}
        >
          {msg.text}
        </p>
      )}
    </ComicPanel>
  );
}
