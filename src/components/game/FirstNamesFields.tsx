import { FIRST_NAME_MAX } from '@/content/names';

/**
 * Primeiro nome dos alunos da dupla (30/11). Só o PRIMEIRO nome: o aluno 2 é opcional
 * (quem joga sozinho deixa em branco). A validação de verdade é `parseFirstNames`.
 */
export function FirstNamesFields({
  value,
  onChange,
  disabled,
}: {
  value: [string, string];
  onChange: (v: [string, string]) => void;
  disabled?: boolean;
}) {
  const field = (i: 0 | 1, label: string) => (
    <label className="flex flex-col gap-1 font-type text-base text-paper">
      {label}
      <input
        value={value[i]}
        disabled={disabled}
        maxLength={FIRST_NAME_MAX}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          // uma palavra só: o espaço some (sem sobrenome)
          const v = e.target.value.replace(/\s+/g, '');
          onChange(i === 0 ? [v, value[1]] : [value[0], v]);
        }}
        placeholder={i === 0 ? 'Ex.: Ana' : 'Ex.: Leo (opcional)'}
        className="min-h-12 w-full border-[3px] border-ink bg-paper px-3 font-body text-xl font-bold text-ink"
      />
    </label>
  );
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {field(0, 'Primeiro nome do aluno 1')}
      {field(1, 'Primeiro nome do aluno 2')}
      <p className="font-type text-sm text-mist">
        Só o <strong className="text-paper">primeiro nome</strong>, sem sobrenome. Ele aparece
        pequeno na ficha, para a Narradora saber quem é a dupla.
      </p>
    </div>
  );
}
