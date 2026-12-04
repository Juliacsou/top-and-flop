// Inteligência de compatibilidade Tema × Letra para garantir rodadas jogáveis em Português.
// Letras removidas globalmente por baixa viabilidade no português falado: K, W, X, Y, Z.
export const PLAYABLE_ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V',
];

// Conjunto seguro para temas abertos (frases, desculpas, situações, coisas variadas)
const BROAD_OPEN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J',
  'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'V',
];

// Conjunto seguro para listas de substantivos mais restritas (frutas, países, instrumentos, etc.)
const STRICT_NOUN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'L', 'M', 'P', 'R', 'S', 'T', 'V',
];

interface RuleMatch {
  pattern: RegExp;
  allowed: string[];
}

// Regras específicas por domínio em Português para garantir ao menos 4+ opções reais para debate
const DOMAIN_LETTER_RULES: RuleMatch[] = [
  {
    pattern: /instrumentos? musicais?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'P', 'S', 'T', 'V'],
  },
  {
    pattern: /frutas?/i,
    allowed: ['A', 'B', 'C', 'G', 'J', 'L', 'M', 'P', 'S', 'T'],
  },
  {
    pattern: /pa[ií]ses/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'I', 'J', 'M', 'N', 'P', 'R', 'S', 'T', 'U', 'V'],
  },
  {
    pattern: /cidades? brasileiras?|capitais?/i,
    allowed: ['A', 'B', 'C', 'F', 'G', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /estados? brasileiros?/i,
    allowed: ['A', 'B', 'C', 'E', 'G', 'M', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /cores?|tonalidades?/i,
    allowed: ['A', 'B', 'C', 'D', 'L', 'M', 'P', 'R', 'V'],
  },
  {
    pattern: /sabores? de (pizza|sorvete|pastel|bolo)/i,
    allowed: ['A', 'B', 'C', 'F', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T'],
  },
  {
    pattern: /esportes?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'J', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /profiss[oõ]es/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'J', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /animais?|bichos?|ra[cç]as? de cachorro/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'J', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /bandeiras?|monumentos?|pontos? tur[ií]sticos?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'I', 'L', 'M', 'P', 'R', 'S', 'T'],
  },
  {
    pattern: /marcas?|aplicativos?|apps?|redes? sociais?|sites?/i,
    allowed: ['A', 'B', 'C', 'D', 'F', 'G', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V'],
  },
  {
    pattern: /filmes?|s[eé]ries?|animes?|desenhos?|novelas?|jogos? de videogame|personagens?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /cantores?|bandas?|m[uú]sicas?|rappers?|duplas?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /comidas?|sobremesas?|doces?|salgadinhos?|bebidas?|ingredientes?|pratos?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /nomes? (de|ruins|bonitos|estranhos)|apelidos?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /meios? de transporte|carros?|ve[ií]culos?/i,
    allowed: ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /roupas?|acess[oó]rios?|cal[cç]ados?/i,
    allowed: ['A', 'B', 'C', 'G', 'J', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /partes? do corpo|doen[cç]as?|sintomas?|rem[eé]dios?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /flores?|plantas?|[aá]rvores?/i,
    allowed: ['A', 'B', 'C', 'D', 'G', 'I', 'J', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
  {
    pattern: /planetas?|astros?|constela[cç][oõ]es?|elementos? qu[ií]micos?/i,
    allowed: ['A', 'C', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V'],
  },
  {
    pattern: /palavr[oõ]es?|g[ií]rias?|xingamentos?/i,
    allowed: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'V'],
  },
];

// Padrões de temas abertos (frases/situações/desculpas/coisas) que funcionam bem com letras amplas
const OPEN_PROMPT_PATTERN =
  /coisas?|motivos?|desculpas?|sinais?|lugares?|momentos?|hobbies?|segredos?|mentiras?|habilidades?|superpoderes?|presentes?|objetos?|tarefas?|gastos?|regras?|manias?|medos?|sonhos?|formas?|jeitos?|atitudes?|situa[cç][oõ]es?|raz[oõ]es?|fatos?|hist[oó]rias?|itens?|dicas?|perguntas?|respostas?/i;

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

  // Segurança caso sobre algo muito restrito
  return filtered.length > 0 ? filtered : STRICT_NOUN_LETTERS.filter((l) => baseSet.has(l));
}

export function isComboViable(themeTitle: string, letter: string, blockedLetters?: string[]): boolean {
  const viable = getViableLettersForTheme(themeTitle, blockedLetters);
  return viable.includes(letter.toUpperCase());
}
