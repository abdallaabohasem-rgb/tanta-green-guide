import { useEffect, useState } from 'react';
import type { DraftTreePhoto } from '@/types/domain';

export const maxPendingTreePhotoBytes = 5 * 1024 * 1024;
export const maxPendingTreeImageDimension = 8192;
export const allowedPendingTreeImageTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export const allowedImageTypeSet = new Set<string>(allowedPendingTreeImageTypes);

export type ImageValidationResult =
  | { ok: true; photo: DraftTreePhoto }
  | { ok: false; error: string };

function decodeImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Fallback to natural dimensions if decode() throws after onload on valid images.
      }
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      } else {
        reject(new Error('Invalid image dimensions'));
      }
    };
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = url;
  });
}

export async function validateAndDecodeTreeImage(file: File): Promise<ImageValidationResult> {
  if (file.size <= 0) {
    return { ok: false, error: 'الملف المختار فاضي. اختار صورة سليمة.' };
  }
  if (!allowedImageTypeSet.has(file.type)) {
    return {
      ok: false,
      error: 'نوع الملف غير مدعوم. اختار صورة بصيغة JPG أو PNG أو WebP أو GIF أو AVIF.',
    };
  }
  if (file.size > maxPendingTreePhotoBytes) {
    return {
      ok: false,
      error: 'حجم الصورة أكبر من الحد المسموح (٥ ميجابايت). اختار صورة أصغر أو صغّرها وجرّب تاني.',
    };
  }

  let previewUrl = '';
  try {
    const bytes = await file.arrayBuffer();
    const blob = new Blob([bytes], { type: file.type });
    previewUrl = URL.createObjectURL(blob);
    const { width, height } = await decodeImageDimensions(previewUrl);
    if (width > maxPendingTreeImageDimension || height > maxPendingTreeImageDimension) {
      URL.revokeObjectURL(previewUrl);
      return {
        ok: false,
        error: `أبعاد الصورة كبيرة جدًا (${width}×${height}). الحد الأقصى المسموح ${maxPendingTreeImageDimension} بكسل.`,
      };
    }
    return {
      ok: true,
      photo: {
        blob,
        previewUrl,
        width,
        height,
        name: file.name || 'tree-photo',
        type: file.type,
        size: blob.size,
      },
    };
  } catch {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    return {
      ok: false,
      error: 'تعذّر قراءة الصورة أو فك ترميزها. تأكّد إنها صورة سليمة وجرّب صورة تانية.',
    };
  }
}

export function useBlobUrls<T extends { id: string; photo: Blob | null }>(items: readonly T[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [broken, setBroken] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const nextUrls: Record<string, string> = {};
    for (const item of items) {
      if (item.photo) {
        nextUrls[item.id] = URL.createObjectURL(item.photo);
      }
    }
    setUrls(nextUrls);
    setBroken({});
    return () => {
      for (const url of Object.values(nextUrls)) {
        URL.revokeObjectURL(url);
      }
    };
  }, [items]);

  function markBroken(id: string) {
    setBroken(prev => ({ ...prev, [id]: true }));
  }

  return { urls, broken, markBroken };
}
