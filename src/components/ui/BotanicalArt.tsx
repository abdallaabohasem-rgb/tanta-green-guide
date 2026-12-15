import { useState } from 'react';
import type { Species } from '@/data/speciesData';

export function CanopyIllustration({
  shape,
  flowerHex = '#D99B26',
  className = '',
}: {
  shape: Species['canopyShape'];
  flowerHex?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="رسم توضيحي لشكل تاج الشجرة"
    >
      <defs>
        <linearGradient id={`sky-${shape}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E6EFE4" />
          <stop offset="100%" stopColor="#F5F2E6" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#sky-${shape})`} />
      {/* Ground & sidewalk line */}
      <rect x="0" y="166" width="320" height="34" fill="#DDD6C5" />
      <rect x="0" y="164" width="320" height="4" fill="#C4BA9F" />
      {/* Tree shadow */}
      <ellipse cx="160" cy="172" rx={shape === 'umbrella' ? 88 : 66} ry="8" fill="#144533" opacity="0.14" />

      {/* Trunk */}
      {shape === 'umbrella' && (
        <>
          <path d="M153 168 L156 108 L130 82 M164 108 L192 80 M159 108 L161 168" stroke="#6B4C35" strokeWidth="10" strokeLinecap="round" fill="none" />
          <ellipse cx="160" cy="72" rx="102" ry="42" fill="#1F6B4E" />
          <ellipse cx="132" cy="64" rx="58" ry="28" fill="#2E8562" />
          <ellipse cx="192" cy="68" rx="54" ry="26" fill="#267757" />
          <circle cx="115" cy="56" r="8" fill={flowerHex} opacity="0.9" />
          <circle cx="154" cy="48" r="10" fill={flowerHex} opacity="0.95" />
          <circle cx="198" cy="58" r="9" fill={flowerHex} opacity="0.9" />
          <circle cx="176" cy="70" r="7" fill={flowerHex} opacity="0.85" />
          <circle cx="136" cy="74" r="6" fill={flowerHex} opacity="0.85" />
        </>
      )}

      {shape === 'vase' && (
        <>
          <path d="M155 168 L157 112 L138 78 M163 112 L182 78 M160 112 L160 168" stroke="#6B4C35" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="160" cy="74" r="52" fill="#1F6B4E" />
          <circle cx="128" cy="82" r="36" fill="#2E8562" />
          <circle cx="192" cy="82" r="36" fill="#267757" />
          <circle cx="145" cy="60" r="8" fill={flowerHex} opacity="0.9" />
          <circle cx="176" cy="64" r="8" fill={flowerHex} opacity="0.9" />
          <circle cx="122" cy="78" r="7" fill={flowerHex} opacity="0.85" />
          <circle cx="196" cy="82" r="7" fill={flowerHex} opacity="0.85" />
        </>
      )}

      {shape === 'spreading' && (
        <>
          <path d="M154 168 L158 104 L126 70 M162 104 L196 72 M160 104 L160 168" stroke="#6B4C35" strokeWidth="10" strokeLinecap="round" fill="none" />
          <ellipse cx="160" cy="70" rx="86" ry="44" fill="#267757" opacity="0.88" />
          <ellipse cx="124" cy="78" rx="46" ry="30" fill="#2E8562" opacity="0.85" />
          <ellipse cx="196" cy="76" rx="46" ry="30" fill="#1F6B4E" opacity="0.85" />
          <circle cx="128" cy="60" r="10" fill={flowerHex} opacity="0.95" />
          <circle cx="164" cy="48" r="11" fill={flowerHex} opacity="0.95" />
          <circle cx="194" cy="64" r="9" fill={flowerHex} opacity="0.95" />
          <circle cx="146" cy="80" r="7" fill={flowerHex} opacity="0.85" />
        </>
      )}

      {shape === 'dense' && (
        <>
          <rect x="152" y="108" width="16" height="60" rx="6" fill="#6B4C35" />
          <circle cx="160" cy="78" r="56" fill="#144533" />
          <circle cx="132" cy="86" r="38" fill="#1F6B4E" />
          <circle cx="188" cy="86" r="38" fill="#1F6B4E" />
          <circle cx="160" cy="54" r="34" fill="#2E8562" />
        </>
      )}
    </svg>
  );
}

export function SpeciesMedia({ tree }: { tree: Species }) {
  const [imgError, setImgError] = useState(false);

  if (!tree.photo || imgError) {
    return (
      <figure className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-subtle)]">
        <div className="relative h-52 w-full">
          <CanopyIllustration shape={tree.canopyShape} flowerHex={tree.flowerHex} />
          <span className="absolute bottom-2.5 start-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)] shadow-xs">
            رسم تخطيطي لشكل التاج والظل
          </span>
        </div>
        <figcaption className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-ink-muted)]">
          توضيح بصري لشكل النمو · الإزهار: {tree.flowerColorLabel}
        </figcaption>
      </figure>
    );
  }

  const thumbUrl = `https://upload.wikimedia.org/wikipedia/commons/thumb/${tree.photo}/960px-${tree.photo.split('/').at(-1)}`;

  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-subtle)]">
      <a
        href={`https://commons.wikimedia.org/wiki/File:${tree.file}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`افتح صورة ${tree.name} ومصدرها`}
        className="block relative h-52 w-full overflow-hidden bg-[var(--color-subtle)] group"
      >
        <img
          src={thumbUrl}
          alt={`شجرة ${tree.name} من النوع ${tree.scientific}`}
          width="960"
          height="640"
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
      </a>
      <figcaption className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-ink-muted)] leading-relaxed">
        صورة مرجعية للنوع ·{' '}
        <a
          href={`https://commons.wikimedia.org/wiki/File:${tree.file}`}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[var(--color-primary)] underline underline-offset-2"
        >
          <bdi>{tree.author}</bdi>
        </a>{' '}
        ·{' '}
        <a
          href={`https://creativecommons.org/licenses/${tree.license}/4.0/`}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          <bdi>{tree.license === 'by' ? 'CC BY 4.0' : 'CC BY-SA 4.0'}</bdi>
        </a>
      </figcaption>
    </figure>
  );
}

export function ClayPitDiagram() {
  return (
    <svg
      viewBox="0 0 460 230"
      className="w-full h-auto rounded-2xl border border-[var(--color-border-subtle)] bg-[#F5F2E8]"
      role="img"
      aria-label="قطاع توضيحي لتجهيز حوض زراعة الشجرة في تربة طنطا الطينية"
    >
      {/* Sky */}
      <rect x="0" y="0" width="460" height="115" fill="#EDF3EC" />
      {/* Clay subsoil */}
      <rect x="0" y="130" width="460" height="100" fill="#C7B69B" />
      <text x="20" y="212" fontSize="12" fontWeight="600" fill="#4D3D27">
        غطاء طيني رسوبي بطيء الصرف (طنطا / الدلتا)
      </text>

      {/* Sidewalk pavement left & right */}
      <rect x="0" y="112" width="150" height="18" fill="#DDD6C5" stroke="#B6AC95" />
      <rect x="310" y="112" width="150" height="18" fill="#DDD6C5" stroke="#B6AC95" />
      <text x="75" y="125" textAnchor="middle" fontSize="11" fill="#3B453F">
        ممر مشاة صافي
      </text>
      <text x="385" y="125" textAnchor="middle" fontSize="11" fill="#3B453F">
        الشارع / الرصف
      </text>

      {/* Raised mound / planting basin */}
      <path d="M150 112 Q230 98 310 112 L300 185 L160 185 Z" fill="#8C6D4F" />
      <ellipse cx="230" cy="112" rx="76" ry="8" fill="#6F5338" />
      {/* Drainage gravel layer at bottom of pit */}
      <rect x="165" y="168" width="130" height="16" rx="4" fill="#A6A39B" />
      <text x="230" y="180" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1C2721">
        طبقة تصريف ومخلوط تربة مهوّاة
      </text>

      {/* Tree & Stake */}
      <line x1="212" y1="62" x2="212" y2="145" stroke="#A67C52" strokeWidth="4" strokeLinecap="round" />
      <line x1="212" y1="86" x2="230" y2="86" stroke="#144533" strokeWidth="2" strokeDasharray="3 2" />
      <rect x="225" y="60" width="10" height="62" rx="4" fill="#5D402B" />
      <circle cx="230" cy="44" r="28" fill="#1F6B4E" />
      <circle cx="212" cy="50" r="18" fill="#2E8562" />
      <circle cx="248" cy="50" r="18" fill="#2E8562" />

      {/* Labels */}
      <text x="230" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFDF9">
        حوض مرتفع قليلًا يمنع ركود الماء
      </text>
      <text x="195" y="75" textAnchor="end" fontSize="11" fontWeight="600" fill="#144533">
        دعامة خشبية
      </text>
    </svg>
  );
}
