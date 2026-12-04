export interface PopAvatarDef {
  id: string;
  label: string;
}

export const POP_AVATARS: PopAvatarDef[] = [
  { id: 'pizza', label: 'Pizza' },
  { id: 'crown', label: 'Coroa' },
  { id: 'bolt', label: 'Raio' },
  { id: 'skull', label: 'Caveira' },
  { id: 'rocket', label: 'Foguete' },
  { id: 'duck', label: 'Pato' },
  { id: 'alien', label: 'Alien' },
  { id: 'ghost', label: 'Fantasma' },
  { id: 'brain', label: 'Cérebro' },
  { id: 'banana', label: 'Banana' },
  { id: 'shades', label: 'Óculos' },
  { id: 'bomb', label: 'Bomba' },
  { id: 'trophy', label: 'Troféu' },
  { id: 'eye', label: 'Olho' },
  { id: 'flame', label: 'Fogo' },
  { id: 'gamepad', label: 'Controle' },
];

// Paleta vibrante inspirada em adesivos/etiquetas escolares em contraste com o caderno branco e azul #0131CD
export const PLAYER_COLORS: string[] = [
  '#B9FC01', // Verde Cana (assinatura)
  '#0131CD', // Azul Aculturados
  '#FF6B35', // Laranja Marca-texto
  '#00D2FF', // Ciano Sticker
  '#FF3377', // Rosa Chiclete
  '#FFD400', // Amarelo Post-it
  '#8A2BE2', // Roxo Elétrico
  '#00E599', // Menta Neon
  '#FF4D4D', // Vermelho Caneta
  '#4F7CAC', // Jeans Escolar
  '#FFB703', // Mostarda Pop
  '#FB5607', // Tangerina
];

export function pickUniqueAvatarAndColor(
  existing: Array<{ avatarId: string; colorHex: string }>
): { avatarId: string; colorHex: string } {
  const usedAvatars = new Set(existing.map((p) => p.avatarId));
  const usedColors = new Set(existing.map((p) => p.colorHex));

  const freeAvatars = POP_AVATARS.filter((a) => !usedAvatars.has(a.id));
  const freeColors = PLAYER_COLORS.filter((c) => !usedColors.has(c));

  const avatarPool = freeAvatars.length > 0 ? freeAvatars : POP_AVATARS;
  const colorPool = freeColors.length > 0 ? freeColors : PLAYER_COLORS;

  const avatarId = avatarPool[Math.floor(Math.random() * avatarPool.length)].id;
  const colorHex = colorPool[Math.floor(Math.random() * colorPool.length)];

  return { avatarId, colorHex };
}

export function getContrastTextForHex(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0C1538' : '#FFFFFF';
}
