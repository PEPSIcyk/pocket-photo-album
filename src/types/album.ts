export type HandwritingFontId =
  | 'ma-shan-zheng'
  | 'long-cang'
  | 'zhi-mang-xing'
  | 'zcool-kuaile'
  | 'liu-jian-mao-cao';

export type WeatherKind = 'sunny' | 'partly-cloudy' | 'rainy' | 'snowy' | 'night';

export type PhotoCornerAccent =
  | 'pink-bow'
  | 'gingham-tape'
  | 'heart-sticker'
  | 'none';

export type StampKind = 'strawberry' | 'coffee' | 'blossom' | 'star' | 'camera';

export type DoodleKind = 'cake' | 'heart' | 'coffee' | 'sparkles' | 'flower';

export interface PhotoItem {
  id: string;
  imageUrl: string;
  caption: string;
  dateLabel: string;
  weather: WeatherKind;
  diaryText: string;
  fontId: HandwritingFontId;
  cornerAccent: PhotoCornerAccent;
  stampKind: StampKind;
  doodleKind: DoodleKind;
  mountColor: 'blush' | 'sage';
  tiltDeg: number;
  createdAt: number;
  updatedAt: number;
}

export interface AlbumPage {
  id: string;
  title?: string;
  photos: PhotoItem[];
  decorSeed: number;
}

export interface AlbumCover {
  title: string;
  subtitle: string;
  headerTitle: string;
}

export interface AlbumData {
  version: 1;
  id: string;
  cover: AlbumCover;
  pages: AlbumPage[];
  updatedAt: number;
}
