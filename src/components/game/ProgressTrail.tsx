import { cn } from '@/components/comic';
import type { TrailStep } from '@/engine/whereStopped';

const ICON: Record<string, string> = {
  lock1: '1',
  lock2: '2',
  lock3: '3',
  vault: '🏛️',
  bonus: '⭐',
};

/**
 * Trilha compacta do episódio (01/12): cadeados, Cofre e missão bônus. Cada passo tem ícone e
 * texto escondido para leitor de tela (nunca só cor): feito ✔, agora ▶, falta.
 */
export function ProgressTrail({ trail, className }: { trail: TrailStep[]; className?: string }) {
  return (
    <ol className={cn('flex items-center gap-1', className)} aria-label="Trilha do episódio">
      {trail.map((t, i) => (
        <li key={t.id} className="flex items-center gap-1">
          {i > 0 && (
            <span
              aria-hidden
              className={cn(
                'h-0.5 w-2 sm:w-3',
                t.state === 'todo' ? 'bg-graphite-light' : 'bg-success',
              )}
            />
          )}
          <span
            title={`${t.label}: ${t.state === 'done' ? 'feito' : t.state === 'current' ? 'agora' : 'falta'}`}
            className={cn(
              'grid h-6 min-w-6 place-items-center rounded-full border-2 px-1 font-heist text-sm leading-none',
              t.state === 'done' && 'border-success bg-success text-ink',
              t.state === 'current' && 'border-brass bg-brass text-ink glow-brass',
              t.state === 'todo' && 'border-graphite-light bg-night text-mist',
            )}
          >
            {t.state === 'done' && t.id.startsWith('lock') ? '✔' : ICON[t.id]}
            <span className="sr-only">
              {t.label}: {t.state === 'done' ? 'feito' : t.state === 'current' ? 'agora' : 'falta'}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
