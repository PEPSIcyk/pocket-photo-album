import type {
  DoodleKind,
  PhotoCornerAccent,
  StampKind,
  WeatherKind,
} from '../types/album';

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  symbol: string;
}

export const WEATHER_OPTIONS: OptionMeta<WeatherKind>[] = [
  { id: 'sunny', label: '晴朗', symbol: '☀️' },
  { id: 'partly-cloudy', label: '微云', symbol: '⛅' },
  { id: 'rainy', label: '细雨', symbol: '🌧️' },
  { id: 'snowy', label: '初雪', symbol: '❄️' },
  { id: 'night', label: '星夜', symbol: '🌙' },
];

export const CORNER_ACCENT_OPTIONS: OptionMeta<PhotoCornerAccent>[] = [
  { id: 'pink-bow', label: '丝带蝴蝶结', symbol: '🎀' },
  { id: 'gingham-tape', label: '格纹纸胶带', symbol: '🩹' },
  { id: 'heart-sticker', label: '小爱心贴纸', symbol: '🩷' },
  { id: 'none', label: '极简留白', symbol: '✨' },
];

export const STAMP_OPTIONS: OptionMeta<StampKind>[] = [
  { id: 'strawberry', label: '草莓邮票', symbol: '🍓' },
  { id: 'coffee', label: '咖啡邮票', symbol: '☕' },
  { id: 'blossom', label: '樱花邮票', symbol: '🌸' },
  { id: 'star', label: '星辰邮票', symbol: '⭐' },
  { id: 'camera', label: '胶片邮票', symbol: '📷' },
];

export const DOODLE_OPTIONS: OptionMeta<DoodleKind>[] = [
  { id: 'cake', label: '草莓蛋糕', symbol: '🍰' },
  { id: 'heart', label: '双心涂鸦', symbol: '💕' },
  { id: 'coffee', label: '拉花拿铁', symbol: '☕' },
  { id: 'sparkles', label: '星光闪耀', symbol: '✨' },
  { id: 'flower', label: '小雏菊', symbol: '🌼' },
];

export const MOUNT_COLOR_OPTIONS: OptionMeta<'blush' | 'sage'>[] = [
  { id: 'blush', label: '藕粉角贴', symbol: '🌸' },
  { id: 'sage', label: '浅灰绿角贴', symbol: '🌿' },
];

export interface PageDecorPreset {
  tapes: Array<{
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    variant: 'gingham' | 'kraft';
    rotateDeg: number;
  }>;
  hearts: Array<{
    topPct: number;
    leftPct: number;
    color: 'rose' | 'kraft';
    size: number;
    rotateDeg: number;
  }>;
  memoCorner: 'bottom-left' | 'top-right' | 'bottom-right';
}

export const PAGE_DECOR_PRESETS: PageDecorPreset[] = [
  {
    tapes: [
      { position: 'top-right', variant: 'gingham', rotateDeg: -14 },
      { position: 'bottom-right', variant: 'gingham', rotateDeg: 16 },
    ],
    hearts: [
      { topPct: 14, leftPct: 45, color: 'rose', size: 14, rotateDeg: -12 },
      { topPct: 86, leftPct: 60, color: 'rose', size: 13, rotateDeg: 10 },
    ],
    memoCorner: 'bottom-left',
  },
  {
    tapes: [
      { position: 'top-left', variant: 'gingham', rotateDeg: -18 },
      { position: 'bottom-right', variant: 'gingham', rotateDeg: -12 },
    ],
    hearts: [
      { topPct: 58, leftPct: 88, color: 'rose', size: 14, rotateDeg: 14 },
      { topPct: 16, leftPct: 18, color: 'kraft', size: 12, rotateDeg: -8 },
    ],
    memoCorner: 'top-right',
  },
  {
    tapes: [
      { position: 'top-right', variant: 'kraft', rotateDeg: 15 },
      { position: 'bottom-left', variant: 'gingham', rotateDeg: -15 },
    ],
    hearts: [
      { topPct: 24, leftPct: 82, color: 'rose', size: 13, rotateDeg: 8 },
      { topPct: 78, leftPct: 20, color: 'kraft', size: 13, rotateDeg: -14 },
    ],
    memoCorner: 'bottom-right',
  },
  {
    tapes: [
      { position: 'top-left', variant: 'kraft', rotateDeg: -12 },
      { position: 'bottom-right', variant: 'gingham', rotateDeg: 18 },
    ],
    hearts: [
      { topPct: 18, leftPct: 52, color: 'rose', size: 14, rotateDeg: 12 },
      { topPct: 82, leftPct: 38, color: 'rose', size: 12, rotateDeg: -10 },
    ],
    memoCorner: 'bottom-left',
  },
];

export function getPageDecorPreset(seed: number): PageDecorPreset {
  const index = Math.abs(Math.floor(seed)) % PAGE_DECOR_PRESETS.length;
  return PAGE_DECOR_PRESETS[index];
}
