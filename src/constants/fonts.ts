import type { HandwritingFontId } from '../types/album';

export interface HandwritingFontOption {
  id: HandwritingFontId;
  name: string;
  fontFamily: string;
  description: string;
  samplePreview: string;
}

export const DEFAULT_HANDWRITING_FONT_ID: HandwritingFontId = 'ma-shan-zheng';

export const HANDWRITING_FONTS: HandwritingFontOption[] = [
  {
    id: 'ma-shan-zheng',
    name: '温柔楷笔',
    fontFamily: "'Ma Shan Zheng', 'Caveat', cursive",
    description: '温润自然的手写毛笔楷书（默认推荐）',
    samplePreview: '草莓蛋糕与你 · 05.18',
  },
  {
    id: 'long-cang',
    name: '清秀钢笔',
    fontFamily: "'Long Cang', 'Caveat', cursive",
    description: '纤细清秀的日常钢笔手账体',
    samplePreview: '巷口咖啡馆的午后阳光',
  },
  {
    id: 'zhi-mang-xing',
    name: '随性行书',
    fontFamily: "'Zhi Mang Xing', 'Caveat', cursive",
    description: '灵动洒脱的连笔行书笔记体',
    samplePreview: '微风与晚霞都在身边',
  },
  {
    id: 'zcool-kuaile',
    name: '可爱圆字',
    fontFamily: "'ZCOOL KuaiLe', 'Caveat', cursive",
    description: '圆润俏皮的马克笔手绘体',
    samplePreview: '平凡的每一天都很珍贵',
  },
  {
    id: 'liu-jian-mao-cao',
    name: '诗意草书',
    fontFamily: "'Liu Jian Mao Cao', 'Caveat', cursive",
    description: '舒展写意的墨水信笺草书',
    samplePreview: '落雪时记得喝热可可',
  },
];

const FONT_MAP: Record<HandwritingFontId, HandwritingFontOption> =
  HANDWRITING_FONTS.reduce(
    (acc, font) => {
      acc[font.id] = font;
      return acc;
    },
    {} as Record<HandwritingFontId, HandwritingFontOption>,
  );

export function isValidFontId(value: unknown): value is HandwritingFontId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(FONT_MAP, value)
  );
}

export function getFontFamily(fontId: HandwritingFontId | string | undefined): string {
  if (fontId && isValidFontId(fontId)) {
    return FONT_MAP[fontId].fontFamily;
  }
  return FONT_MAP[DEFAULT_HANDWRITING_FONT_ID].fontFamily;
}
