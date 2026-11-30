/**
 * Listas fechadas de nomes (seção 9.5 / RN-49). Sem texto livre.
 * Decisão da May (13/11): também valem os nomes dos personagens da série e do anime
 * (só os NOMES; imagens, logos e músicas oficiais continuam proibidos).
 */

/** Bando: codinomes de personagem da série de assalto. */
export const HEIST_CHARACTER_NAMES = [
  'Tóquio',
  'Berlim',
  'Nairóbi',
  'Rio',
  'Denver',
  'Moscou',
  'Helsinque',
  'Oslo',
  'Lisboa',
  'Estocolmo',
  'Palermo',
  'Bogotá',
  'Marselha',
  'Manila',
  'Pamplona',
] as const;

/** Piratas: nomes de personagem do anime de piratas. */
export const PIRATE_CHARACTER_NAMES = [
  'Luffy',
  'Zoro',
  'Nami',
  'Usopp',
  'Sanji',
  'Chopper',
  'Robin',
  'Franky',
  'Brook',
  'Jinbe',
  'Ace',
  'Sabo',
  'Shanks',
  'Law',
  'Vivi',
  'Hancock',
  'Yamato',
  'Carrot',
  'Buggy',
  'Koby',
] as const;

/** Bando: cidades do Brasil. */
export const BRAZIL_CITY_NAMES = [
  'Manaus',
  'Recife',
  'Floripa',
  'Barueri',
  'Salvador',
  'Belém',
  'Natal',
  'Cuiabá',
  'Curitiba',
  'Fortaleza',
  'Goiânia',
  'Maceió',
  'Vitória',
  'Palmas',
  'Macapá',
  'Aracaju',
  'Teresina',
  'Porto Alegre',
  'São Luís',
  'Boa Vista',
] as const;

/** Piratas: apelidos piratas originais. */
export const ORIGINAL_PIRATE_NAMES = [
  'Tubarão Risonho',
  'Âncora Dourada',
  'Olho de Coral',
  'Barba de Algas',
  'Gaivota Veloz',
  'Polvo Sabido',
  'Canhão Gentil',
  'Maré Alta',
  'Bússola Torta',
  'Concha Brilhante',
  'Tempestade Mansa',
  'Baleia Dançarina',
  'Arpão Prateado',
  'Caranguejo Valente',
  'Vela Rasgada',
  'Siri Sorrateiro',
  'Estrela-do-Mar',
  'Coral Vermelho',
  'Mapa Perdido',
  'Pérola Azul',
] as const;

/** Todas as opções do Bando (o servidor valida contra esta lista). */
export const CITY_NAMES = [...HEIST_CHARACTER_NAMES, ...BRAZIL_CITY_NAMES] as const;
/** Todas as opções dos Piratas. */
export const PIRATE_NAMES = [...PIRATE_CHARACTER_NAMES, ...ORIGINAL_PIRATE_NAMES] as const;

/** Abas da escolha de nome (cada aba cabe na tela). */
export const NAME_GROUPS = {
  red: [
    { label: 'Personagens', names: HEIST_CHARACTER_NAMES },
    { label: 'Cidades do Brasil', names: BRAZIL_CITY_NAMES },
  ],
  blue: [
    { label: 'Personagens', names: PIRATE_CHARACTER_NAMES },
    { label: 'Nomes piratas', names: ORIGINAL_PIRATE_NAMES },
  ],
} as const;

export type CityName = (typeof CITY_NAMES)[number];
export type PirateName = (typeof PIRATE_NAMES)[number];

/**
 * Primeiro nome dos alunos da dupla (decisão da May, 30/11: ajuda a reconhecer a dupla na
 * mescla de fichas). SÓ o primeiro nome (uma palavra, sem sobrenome), 1 ou 2 alunos.
 * Aparece pequeno embaixo do codinome nas telas da Narradora e na ficha da própria dupla;
 * nunca no projetor, certificado ou CSV. Apagado no "Encerrar temporada" (junto com a dupla).
 */
export const FIRST_NAME_MAX = 20;
const FIRST_NAME = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'-]{1,19}$/;

/** Valida e arruma ("ana" → "Ana"). Devolve null se algum nome for inválido. */
export function parseFirstNames(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const names = raw.map((n) => (typeof n === 'string' ? n.trim() : '')).filter((n) => n.length > 0);
  if (names.length < 1 || names.length > 2) return null;
  if (!names.every((n) => FIRST_NAME.test(n))) return null;
  const cap = (w: string) =>
    w.charAt(0).toLocaleUpperCase('pt-BR') + w.slice(1).toLocaleLowerCase('pt-BR');
  return names.map((n) => n.split('-').map(cap).join('-'));
}

/** "Ana e Leo" (ou só "Ana"). */
export function formatFirstNames(names: readonly string[] | undefined | null): string {
  return (names ?? []).join(' e ');
}
