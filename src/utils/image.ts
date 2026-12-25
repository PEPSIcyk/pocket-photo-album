export class ImageProcessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageProcessError';
  }
}

export interface CompressOptions {
  maxEdge?: number;
  quality?: number;
}

const DEFAULT_MAX_EDGE = 960;
const DEFAULT_QUALITY = 0.78;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new ImageProcessError('图片读取或压缩失败，请换一张图片重试'));
      }
    };
    reader.onerror = () => {
      reject(new ImageProcessError('图片读取或压缩失败，请换一张图片重试'));
    };
    try {
      reader.readAsDataURL(file);
    } catch {
      reject(new ImageProcessError('图片读取或压缩失败，请换一张图片重试'));
    }
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      reject(new ImageProcessError('图片读取或压缩失败，请换一张图片重试'));
    };
    img.src = src;
  });
}

function renderScaledJpeg(
  img: HTMLImageElement,
  maxEdge: number,
  quality: number,
): string {
  if (typeof document === 'undefined') {
    throw new ImageProcessError('图片读取或压缩失败，请换一张图片重试');
  }
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;
  if (!srcWidth || !srcHeight) {
    throw new ImageProcessError('图片读取或压缩失败，请换一张图片重试');
  }

  const longest = Math.max(srcWidth, srcHeight);
  const scale = longest > maxEdge ? maxEdge / longest : 1;
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new ImageProcessError('图片读取或压缩失败，请换一张图片重试');
  }

  // Fill warm white base so transparent PNGs become clean cream/white JPEG
  ctx.fillStyle = '#FCF8F0';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const output = canvas.toDataURL('image/jpeg', quality);
  if (!output || !output.startsWith('data:image/')) {
    throw new ImageProcessError('图片读取或压缩失败，请换一张图片重试');
  }
  return output;
}

export async function compressImageFile(
  file: File,
  options: CompressOptions = {},
): Promise<string> {
  if (!file || !file.type || !file.type.startsWith('image/')) {
    throw new ImageProcessError('请选择有效的图片文件（支持 JPG、PNG、WebP）');
  }

  const maxEdge = options.maxEdge ?? DEFAULT_MAX_EDGE;
  const quality = options.quality ?? DEFAULT_QUALITY;
  const rawDataUrl = await readFileAsDataUrl(file);

  if (file.type === 'image/svg+xml' || rawDataUrl.startsWith('data:image/svg+xml')) {
    return rawDataUrl;
  }

  const img = await loadImageElement(rawDataUrl);
  return renderScaledJpeg(img, maxEdge, quality);
}

export async function downscaleDataUrlForLink(
  dataUrl: string,
  maxEdge = 480,
  quality = 0.58,
): Promise<string> {
  if (!dataUrl || dataUrl.startsWith('data:image/svg+xml')) {
    return dataUrl;
  }
  if (typeof document === 'undefined') {
    return dataUrl;
  }

  try {
    const img = await loadImageElement(dataUrl);
    return renderScaledJpeg(img, maxEdge, quality);
  } catch {
    return dataUrl;
  }
}
