import {
  DEFAULT_HANDWRITING_FONT_ID,
  isValidFontId,
} from '../constants/fonts';
import type {
  AlbumCover,
  AlbumData,
  AlbumPage,
  DoodleKind,
  PhotoCornerAccent,
  PhotoItem,
  StampKind,
  WeatherKind,
} from '../types/album';

export const MAX_PHOTOS_PER_PAGE = 3;

const VALID_WEATHERS = new Set<WeatherKind>([
  'sunny',
  'partly-cloudy',
  'rainy',
  'snowy',
  'night',
]);

const VALID_ACCENTS = new Set<PhotoCornerAccent>([
  'pink-bow',
  'gingham-tape',
  'heart-sticker',
  'none',
]);

const VALID_STAMPS = new Set<StampKind>([
  'strawberry',
  'coffee',
  'blossom',
  'star',
  'camera',
]);

const VALID_DOODLES = new Set<DoodleKind>([
  'cake',
  'heart',
  'coffee',
  'sparkles',
  'flower',
]);

const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function formatTodayDateLabel(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekday = WEEKDAYS_ZH[date.getDay()] ?? '周六';
  return `${year}. ${month}. ${day} (${weekday})`;
}

export function createDefaultPhoto(
  partial: Partial<PhotoItem> & { imageUrl: string },
): PhotoItem {
  const now = Date.now();
  return {
    id: partial.id ?? generateId('photo'),
    imageUrl: partial.imageUrl,
    caption: partial.caption?.trim() || '这一刻的小美好',
    dateLabel: partial.dateLabel?.trim() || formatTodayDateLabel(),
    weather:
      partial.weather && VALID_WEATHERS.has(partial.weather)
        ? partial.weather
        : 'sunny',
    diaryText:
      partial.diaryText ??
      '把今天收集到的小碎片贴进相册里，以后翻看也会觉得很温暖。',
    fontId:
      partial.fontId && isValidFontId(partial.fontId)
        ? partial.fontId
        : DEFAULT_HANDWRITING_FONT_ID,
    cornerAccent:
      partial.cornerAccent && VALID_ACCENTS.has(partial.cornerAccent)
        ? partial.cornerAccent
        : 'pink-bow',
    stampKind:
      partial.stampKind && VALID_STAMPS.has(partial.stampKind)
        ? partial.stampKind
        : 'strawberry',
    doodleKind:
      partial.doodleKind && VALID_DOODLES.has(partial.doodleKind)
        ? partial.doodleKind
        : 'cake',
    mountColor: partial.mountColor === 'sage' ? 'sage' : 'blush',
    tiltDeg:
      typeof partial.tiltDeg === 'number' && Number.isFinite(partial.tiltDeg)
        ? Math.max(-3.5, Math.min(3.5, partial.tiltDeg))
        : -1.5,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
  };
}

export interface FlattenedPhotoEntry {
  photo: PhotoItem;
  pageIndex: number;
  slotIndex: number;
}

export function flattenPhotos(album: AlbumData): FlattenedPhotoEntry[] {
  const result: FlattenedPhotoEntry[] = [];
  album.pages.forEach((page, pageIndex) => {
    page.photos.forEach((photo, slotIndex) => {
      result.push({ photo, pageIndex, slotIndex });
    });
  });
  return result;
}

export function insertPhotoIntoAlbum(
  album: AlbumData,
  newPhoto: PhotoItem,
  targetPageIndex?: number,
): { album: AlbumData; pageIndex: number; photoId: string } {
  const now = Date.now();
  const nextPages = album.pages.map((page) => ({
    ...page,
    photos: [...page.photos],
  }));

  let chosenIndex = -1;

  if (
    typeof targetPageIndex === 'number' &&
    targetPageIndex >= 0 &&
    targetPageIndex < nextPages.length &&
    nextPages[targetPageIndex].photos.length < MAX_PHOTOS_PER_PAGE
  ) {
    chosenIndex = targetPageIndex;
  } else {
    chosenIndex = nextPages.findIndex(
      (page) => page.photos.length < MAX_PHOTOS_PER_PAGE,
    );
  }

  if (chosenIndex === -1) {
    const newPage: AlbumPage = {
      id: generateId('page'),
      title: `第 ${nextPages.length + 1} 页日常`,
      photos: [newPhoto],
      decorSeed: nextPages.length,
    };
    nextPages.push(newPage);
    chosenIndex = nextPages.length - 1;
  } else {
    nextPages[chosenIndex].photos.push(newPhoto);
  }

  return {
    album: {
      ...album,
      pages: nextPages,
      updatedAt: now,
    },
    pageIndex: chosenIndex,
    photoId: newPhoto.id,
  };
}

export function updatePhotoInAlbum(
  album: AlbumData,
  photoId: string,
  patch: Partial<PhotoItem>,
): AlbumData {
  const now = Date.now();
  let changed = false;

  const nextPages = album.pages.map((page) => {
    const nextPhotos = page.photos.map((photo) => {
      if (photo.id !== photoId) {
        return photo;
      }
      changed = true;
      return {
        ...photo,
        ...patch,
        id: photo.id,
        fontId:
          patch.fontId !== undefined
            ? isValidFontId(patch.fontId)
              ? patch.fontId
              : photo.fontId
            : photo.fontId,
        weather:
          patch.weather !== undefined
            ? VALID_WEATHERS.has(patch.weather)
              ? patch.weather
              : photo.weather
            : photo.weather,
        cornerAccent:
          patch.cornerAccent !== undefined
            ? VALID_ACCENTS.has(patch.cornerAccent)
              ? patch.cornerAccent
              : photo.cornerAccent
            : photo.cornerAccent,
        stampKind:
          patch.stampKind !== undefined
            ? VALID_STAMPS.has(patch.stampKind)
              ? patch.stampKind
              : photo.stampKind
            : photo.stampKind,
        doodleKind:
          patch.doodleKind !== undefined
            ? VALID_DOODLES.has(patch.doodleKind)
              ? patch.doodleKind
              : photo.doodleKind
            : photo.doodleKind,
        mountColor:
          patch.mountColor !== undefined
            ? patch.mountColor === 'sage'
              ? 'sage'
              : 'blush'
            : photo.mountColor,
        tiltDeg:
          patch.tiltDeg !== undefined && Number.isFinite(patch.tiltDeg)
            ? Math.max(-3.5, Math.min(3.5, patch.tiltDeg))
            : photo.tiltDeg,
        updatedAt: now,
      };
    });
    return {
      ...page,
      photos: nextPhotos,
    };
  });

  if (!changed) {
    return album;
  }

  return {
    ...album,
    pages: nextPages,
    updatedAt: now,
  };
}

export function movePhotoInAlbum(
  album: AlbumData,
  photoId: string,
  directionOrIndex: 'prev' | 'next' | number,
): { album: AlbumData; pageIndex: number } {
  const flat = flattenPhotos(album);
  const currentIdx = flat.findIndex((entry) => entry.photo.id === photoId);
  if (currentIdx === -1) {
    return { album, pageIndex: 0 };
  }

  let targetIdx = currentIdx;
  if (directionOrIndex === 'prev') {
    targetIdx = Math.max(0, currentIdx - 1);
  } else if (directionOrIndex === 'next') {
    targetIdx = Math.min(flat.length - 1, currentIdx + 1);
  } else if (Number.isFinite(directionOrIndex)) {
    targetIdx = Math.max(
      0,
      Math.min(flat.length - 1, Math.floor(directionOrIndex)),
    );
  }

  if (targetIdx === currentIdx) {
    return { album, pageIndex: flat[currentIdx].pageIndex };
  }

  const orderedPhotos = flat.map((entry) => entry.photo);
  const [moved] = orderedPhotos.splice(currentIdx, 1);
  orderedPhotos.splice(targetIdx, 0, moved);

  const now = Date.now();
  let offset = 0;
  let newPageIndex = 0;

  const nextPages: AlbumPage[] = album.pages.map((page, pageIdx) => {
    const capacity = Math.min(MAX_PHOTOS_PER_PAGE, page.photos.length);
    const slice = orderedPhotos.slice(offset, offset + capacity);
    offset += slice.length;
    if (slice.some((p) => p.id === photoId)) {
      newPageIndex = pageIdx;
    }
    return {
      ...page,
      photos: slice,
    };
  });

  return {
    album: {
      ...album,
      pages: nextPages,
      updatedAt: now,
    },
    pageIndex: newPageIndex,
  };
}

export function deletePhotoFromAlbum(
  album: AlbumData,
  photoId: string,
): AlbumData {
  const now = Date.now();
  let removed = false;

  const filteredPages = album.pages.map((page) => {
    const nextPhotos = page.photos.filter((p) => {
      if (p.id === photoId) {
        removed = true;
        return false;
      }
      return true;
    });
    return {
      ...page,
      photos: nextPhotos,
    };
  });

  if (!removed) {
    return album;
  }

  const nonEmptyPages = filteredPages.filter((page) => page.photos.length > 0);
  const finalPages: AlbumPage[] =
    nonEmptyPages.length > 0
      ? nonEmptyPages
      : [
          {
            id: filteredPages[0]?.id ?? generateId('page'),
            title: filteredPages[0]?.title ?? '第 1 页日常',
            photos: [],
            decorSeed: filteredPages[0]?.decorSeed ?? 0,
          },
        ];

  return {
    ...album,
    pages: finalPages,
    updatedAt: now,
  };
}

export function updateCoverInAlbum(
  album: AlbumData,
  coverPatch: Partial<AlbumCover>,
): AlbumData {
  const now = Date.now();
  return {
    ...album,
    cover: {
      title: coverPatch.title !== undefined ? coverPatch.title : album.cover.title,
      subtitle:
        coverPatch.subtitle !== undefined
          ? coverPatch.subtitle
          : album.cover.subtitle,
      headerTitle:
        coverPatch.headerTitle !== undefined
          ? coverPatch.headerTitle
          : album.cover.headerTitle,
    },
    updatedAt: now,
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizePhotoItem(raw: unknown, index: number): PhotoItem {
  if (!isPlainRecord(raw)) {
    throw new Error(`第 ${index + 1} 张照片的数据格式无效`);
  }
  if (typeof raw.imageUrl !== 'string' || !raw.imageUrl.startsWith('data:image/')) {
    throw new Error(`第 ${index + 1} 张照片缺少有效的图片数据`);
  }

  const id =
    typeof raw.id === 'string' && raw.id.trim().length > 0
      ? raw.id
      : generateId(`photo-${index}`);
  const caption =
    typeof raw.caption === 'string' ? raw.caption : '未命名碎片';
  const dateLabel =
    typeof raw.dateLabel === 'string' && raw.dateLabel.trim().length > 0
      ? raw.dateLabel
      : formatTodayDateLabel();
  const diaryText = typeof raw.diaryText === 'string' ? raw.diaryText : '';
  const weather: WeatherKind =
    typeof raw.weather === 'string' &&
    VALID_WEATHERS.has(raw.weather as WeatherKind)
      ? (raw.weather as WeatherKind)
      : 'sunny';
  const fontId = isValidFontId(raw.fontId)
    ? raw.fontId
    : DEFAULT_HANDWRITING_FONT_ID;
  const cornerAccent: PhotoCornerAccent =
    typeof raw.cornerAccent === 'string' &&
    VALID_ACCENTS.has(raw.cornerAccent as PhotoCornerAccent)
      ? (raw.cornerAccent as PhotoCornerAccent)
      : 'pink-bow';
  const stampKind: StampKind =
    typeof raw.stampKind === 'string' &&
    VALID_STAMPS.has(raw.stampKind as StampKind)
      ? (raw.stampKind as StampKind)
      : 'strawberry';
  const doodleKind: DoodleKind =
    typeof raw.doodleKind === 'string' &&
    VALID_DOODLES.has(raw.doodleKind as DoodleKind)
      ? (raw.doodleKind as DoodleKind)
      : 'cake';
  const mountColor: 'blush' | 'sage' =
    raw.mountColor === 'sage' ? 'sage' : 'blush';
  const tiltDeg =
    typeof raw.tiltDeg === 'number' && Number.isFinite(raw.tiltDeg)
      ? Math.max(-3.5, Math.min(3.5, raw.tiltDeg))
      : index % 2 === 0
        ? -1.6
        : 1.4;
  const now = Date.now();
  const createdAt =
    typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
      ? raw.createdAt
      : now;
  const updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : now;

  return {
    id,
    imageUrl: raw.imageUrl,
    caption,
    dateLabel,
    weather,
    diaryText,
    fontId,
    cornerAccent,
    stampKind,
    doodleKind,
    mountColor,
    tiltDeg,
    createdAt,
    updatedAt,
  };
}

export function validateAlbumData(raw: unknown): AlbumData {
  if (!isPlainRecord(raw)) {
    throw new Error('相册数据格式无效，无法加载');
  }
  if (raw.version !== 1) {
    throw new Error('不支持的相册版本，请检查分享文件');
  }
  if (!isPlainRecord(raw.cover)) {
    throw new Error('相册封面信息缺失或损坏');
  }
  if (!Array.isArray(raw.pages) || raw.pages.length === 0) {
    throw new Error('相册页面列表无效或为空');
  }

  const cover: AlbumCover = {
    title:
      typeof raw.cover.title === 'string' && raw.cover.title.trim().length > 0
        ? raw.cover.title
        : '我们的日常纪念册',
    subtitle:
      typeof raw.cover.subtitle === 'string'
        ? raw.cover.subtitle
        : '2024 · pieces of us',
    headerTitle:
      typeof raw.cover.headerTitle === 'string' &&
      raw.cover.headerTitle.trim().length > 0
        ? raw.cover.headerTitle
        : '我们的碎片 · pieces of us',
  };

  let photoCounter = 0;
  const sanitizedPages: AlbumPage[] = [];

  raw.pages.forEach((rawPage, pageIdx) => {
    if (!isPlainRecord(rawPage) || !Array.isArray(rawPage.photos)) {
      throw new Error(`第 ${pageIdx + 1} 页数据格式无效`);
    }
    const baseId =
      typeof rawPage.id === 'string' && rawPage.id.trim().length > 0
        ? rawPage.id
        : generateId(`page-${pageIdx}`);
    const baseTitle =
      typeof rawPage.title === 'string' ? rawPage.title : undefined;
    const decorSeed =
      typeof rawPage.decorSeed === 'number' && Number.isFinite(rawPage.decorSeed)
        ? rawPage.decorSeed
        : pageIdx;

    if (rawPage.photos.length === 0) {
      sanitizedPages.push({
        id: baseId,
        title: baseTitle,
        photos: [],
        decorSeed,
      });
      return;
    }

    const validPhotos = rawPage.photos.map((rawPhoto) =>
      sanitizePhotoItem(rawPhoto, photoCounter++),
    );

    // Enforce <= 3 photos per page by splitting oversized pages cleanly
    for (let i = 0; i < validPhotos.length; i += MAX_PHOTOS_PER_PAGE) {
      const chunk = validPhotos.slice(i, i + MAX_PHOTOS_PER_PAGE);
      sanitizedPages.push({
        id: i === 0 ? baseId : generateId(`page-${pageIdx}-${i}`),
        title: baseTitle,
        photos: chunk,
        decorSeed: decorSeed + Math.floor(i / MAX_PHOTOS_PER_PAGE),
      });
    }
  });

  const nonEmpty = sanitizedPages.filter((p) => p.photos.length > 0);
  const finalPages =
    nonEmpty.length > 0 ? nonEmpty : [sanitizedPages[0]];

  return {
    version: 1,
    id:
      typeof raw.id === 'string' && raw.id.trim().length > 0
        ? raw.id
        : generateId('album'),
    cover,
    pages: finalPages,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : Date.now(),
  };
}

export function mergeAlbumsPreserveLocal(
  localAlbum: AlbumData,
  publishedAlbum: AlbumData,
): { album: AlbumData; addedCount: number } {
  const existingIds = new Set(
    flattenPhotos(localAlbum).map((entry) => entry.photo.id),
  );
  let merged = localAlbum;
  let addedCount = 0;

  for (const entry of flattenPhotos(publishedAlbum)) {
    if (existingIds.has(entry.photo.id)) {
      continue;
    }
    const res = insertPhotoIntoAlbum(merged, { ...entry.photo });
    merged = res.album;
    existingIds.add(entry.photo.id);
    addedCount += 1;
  }

  return { album: merged, addedCount };
}
