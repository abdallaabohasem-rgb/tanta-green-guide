import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { formatArNumber, formatPhotoSize } from '@/lib/formatters';
import { validateAndDecodeTreeImage } from '@/lib/imageValidation';
import type { DraftTreePhoto } from '@/types/domain';

interface Props {
  id: string;
  label: string;
  helpText: string;
  photo: DraftTreePhoto | null;
  disabled?: boolean;
  requiredError?: string;
  onChange: (photo: DraftTreePhoto | null) => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

export function PhotoPicker({
  id,
  label,
  helpText,
  photo,
  disabled = false,
  requiredError = '',
  onChange,
  buttonRef,
}: Props) {
  const [checking, setChecking] = useState(false);
  const [localError, setLocalError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const seqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      seqRef.current += 1;
    };
  }, []);

  const displayError = localError || requiredError;

  async function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const seq = ++seqRef.current;
    setChecking(true);
    setLocalError('');

    const result = await validateAndDecodeTreeImage(file);
    if (!mountedRef.current || seq !== seqRef.current) {
      if (result.ok) URL.revokeObjectURL(result.photo.previewUrl);
      return;
    }
    setChecking(false);

    if (!result.ok) {
      setLocalError(result.error);
      return;
    }

    onChange(result.photo);
  }

  function removePhoto() {
    seqRef.current += 1;
    setChecking(false);
    setLocalError('');
    onChange(null);
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--color-ink)]">
        {label}
      </label>
      <p id={`${id}-help`} className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
        {helpText}
      </p>
      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept="image/*"
        tabIndex={-1}
        className="sr-only"
        onChange={handleSelect}
      />

      <div className="flex flex-wrap gap-2">
        <button
          ref={buttonRef}
          type="button"
          disabled={checking || disabled}
          aria-invalid={Boolean(displayError)}
          aria-describedby={displayError ? `${id}-help ${id}-error` : `${id}-help`}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-primary-mid)] bg-[var(--color-subtle)] px-3.5 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[#dfece0] disabled:opacity-60 cursor-pointer"
        >
          <Camera className="h-4 w-4 shrink-0" />
          <span>{checking ? 'جاري فحص الصورة…' : photo ? 'تغيير الصورة' : 'اختار صورة من الكاميرا أو المعرض'}</span>
        </button>

        {photo && (
          <button
            type="button"
            disabled={checking || disabled}
            onClick={removePhoto}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-terracotta-text)] hover:bg-[var(--color-terracotta-soft)] cursor-pointer"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>إزالة الصورة</span>
          </button>
        )}
      </div>

      {displayError && (
        <p id={`${id}-error`} className="text-xs font-semibold text-[#9E2A1B]" role="alert">
          {displayError}
        </p>
      )}

      {photo && (
        <figure className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-2">
          <img
            src={photo.previewUrl}
            alt="معاينة الصورة المختارة"
            className="max-h-44 w-full rounded-lg object-cover bg-[var(--color-subtle)]"
          />
          <figcaption className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
            {formatPhotoSize(photo.size)} ·{' '}
            <bdi dir="ltr">
              {formatArNumber(photo.width)}×{formatArNumber(photo.height)}
            </bdi>
          </figcaption>
        </figure>
      )}
    </div>
  );
}
