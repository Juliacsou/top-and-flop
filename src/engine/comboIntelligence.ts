// Inteligência de compatibilidade Tema × Letra para garantir rodadas jogáveis em Português.
// Letras removidas globalmente por baixa viabilidade no português falado: H, K, Q, W, X, Y, Z.
export const PLAYABLE_ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J',
  'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V',
];

const BROAD_OPEN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J',
  'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V',
];

const STRICT_NOUN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'L', 'M', 'P', 'R', 'S', 'T', 'V',
];

interface RuleMatch {
  pattern: RegExp;
  allowed: string[];
}

const DOMAIN_LETTER_RULES: RuleMatch[] = [
  {
    pattern: /instrumentos?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'P', 'S', 'T', 'V'],
  },
  {
    pattern: /frutas?/i,
    allowed: ['A', 'B', 'C', 'G', 'J', 'L', 'M', 'P', 'S', 'T'],
  },
  {
    pattern: /pa[ií]ses/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'I', 'J', 'M', 'N', 'P', 'R', 'S', 'T', 'U', 'V'],
  },
  {
    pattern: /cidades?|capitais?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /estados? brasileiros?/i,
    allowed: ['A', 'B', 'C', 'M', 'P', 'R', 'S'],
  },
  {
    pattern: /praias?|ilhas?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'I', 'J', 'M', 'P', 'S', 'T'],
  },
  {
    pattern: /cores?|coisas? (amarelas|vermelhas|azuis|verdes|pretas|brancas)/i,
    allowed: ['A', 'B', 'C', 'D', 'L', 'M', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /queijos?/i,
    allowed: ['B', 'C', 'G', 'M', 'P', 'R'],
  },
  {
    pattern: /sabores? de (pizza|sorvete|bolo)/i,
    allowed: ['A', 'B', 'C', 'F', 'L', 'M', 'N', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /esportes?|lutas?|artes? marciais?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'J', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /times?|clubes?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'P', 'R', 'S', 'V'],
  },
  {
    pattern: /jogadores? de futebol|atletas?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'J', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /profiss[oõ]es/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'J', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /ra[cç]as? de cachorro/i,
    allowed: ['B', 'C', 'D', 'G', 'L', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /animais? marinhos?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'L', 'M', 'O', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /animais?|aves?|insetos?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'J', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /flores?|plantas?|[aá]rvores?/i,
    allowed: ['A', 'B', 'C', 'D', 'G', 'I', 'J', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /idiomas?/i,
    allowed: ['A', 'C', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /meses|feriados?|datas?/i,
    allowed: ['A', 'C', 'D', 'F', 'J', 'M', 'N', 'O', 'P', 'S', 'T'],
  },
  {
    pattern: /marcas? de carro|carros?|motos?/i,
    allowed: ['A', 'B', 'C', 'F', 'J', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /marcas?|aplicativos?|redes? sociais?|sites?/i,
    allowed: ['A', 'B', 'C', 'D', 'F', 'G', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /animes?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /filmes?|s[eé]ries?|desenhos?|novelas?|programas?|jogos?|personagens?|her[oó]is|vil[oõ]es/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /cantores?|bandas?|m[uú]sicas?|atores?|celebridades?|youtubers?|estilos? musicais?|livros?|memes?|podcasts?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /comidas?|sobremesas?|doces?|bebidas?|drinks?|sucos?|salgadinhos?|lanches?|pratos?|temperos?|p[aã]es?|salgados?|carnes?|legumes?|verduras?|biscoitos?|chocolates?|recheios?|ingredientes?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /nomes?|sobrenomes?|apelidos?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /meios? de transporte/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /roupas?|cal[cç]ados?|acess[oó]rios?|perfumes?/i,
    allowed: ['A', 'B', 'C', 'G', 'J', 'L', 'M', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /partes? do corpo|rem[eé]dios?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /palavr[oõ]es?|g[ií]rias?|elogios?|palavras?|verbos?|adjetivos?|sentimentos?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /ferramentas?|eletrodom[eé]sticos?|m[oó]veis?|brinquedos?|materiais? escolares?|mat[eé]rias?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'L', 'M', 'P', 'R', 'S', 'T', 'V'],
  },
];

const OPEN_PROMPT_PATTERN =
  /coisas?|motivos?|desculpas?|lugares?|pontos?|presentes?|objetos?|superpoderes?|fantasias?|mentiras?|sonhos?|hobbies?|manias?|medos?|defeitos?|qualidades?|cheiros?|sons?|brincadeiras?/i;

export function getViableLettersForTheme(
  themeTitle: string,
  explicitBlockedLetters?: string[],
  allowedBaseLetters: string[] = PLAYABLE_ALPHABET
): string[] {
  const blocked = new Set((explicitBlockedLetters ?? []).map((l) => l.toUpperCase()));

  let pool: string[] | null = null;
  for (const rule of DOMAIN_LETTER_RULES) {
    if (rule.pattern.test(themeTitle)) {
      pool = rule.allowed;
      break;
    }
  }

  if (!pool) {
    pool = OPEN_PROMPT_PATTERN.test(themeTitle)
      ? BROAD_OPEN_LETTERS
      : STRICT_NOUN_LETTERS;
  }

  const baseSet = new Set(allowedBaseLetters);
  const filtered = pool.filter((l) => baseSet.has(l) && !blocked.has(l));
  return filtered.length > 0 ? filtered : STRICT_NOUN_LETTERS.filter((l) => baseSet.has(l));
}

export function isComboViable(themeTitle: string, letter: string, blockedLetters?: string[]): boolean {
  const viable = getViableLettersForTheme(themeTitle, blockedLetters);
  return viable.includes(letter.toUpperCase());
}
