import { metersPerFloor } from '@/data/plantingData';
import { formatArDecimal, formatArNumber } from '@/lib/formatters';

interface Props {
  streetWidth: number | null;
  sidewalkWidth: number | null;
  nearFloors: number | null;
  oppositeFloors: number | null;
  bearing: number | null;
}

export function StreetCrossSection({
  streetWidth,
  sidewalkWidth,
  nearFloors,
  oppositeFloors,
  bearing,
}: Props) {
  const street = streetWidth && streetWidth > 0 ? Math.min(Math.max(streetWidth, 6), 36) : 14;
  const sidewalk =
    sidewalkWidth !== null && sidewalkWidth >= 0 ? Math.min(sidewalkWidth, street * 0.45) : 2.5;
  const nearF = nearFloors !== null && nearFloors >= 0 ? Math.min(nearFloors, 12) : 4;
  const farF = oppositeFloors !== null && oppositeFloors >= 0 ? Math.min(oppositeFloors, 12) : 4;

  const svgWidth = 440;
  const groundY = 188;
  const bldgLeftWidth = 64;
  const bldgRightWidth = 64;
  const roadZoneWidth = svgWidth - bldgLeftWidth - bldgRightWidth;

  const sidewalkPx = Math.max(24, Math.min(roadZoneWidth * 0.36, (sidewalk / street) * roadZoneWidth));
  const nearHeightPx = Math.max(18, nearF * 11);
  const farHeightPx = Math.max(18, farF * 11);

  const treeX = bldgLeftWidth + sidewalkPx * 0.65;
  const sunAngleLabel =
    bearing === null
      ? 'الشارع والرصيف'
      : bearing < 25 || bearing > 155
        ? 'محور شمال–جنوب'
        : bearing >= 65 && bearing <= 115
          ? 'محور شرق–غرب'
          : 'محور مائل';

  return (
    <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-bold text-[var(--color-primary)]">رسم توضيحي لمقطع الشارع والرصيف</span>
        <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 font-medium text-[var(--color-primary)]">
          {sunAngleLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 440 220"
        className="w-full h-auto rounded-xl bg-gradient-to-b from-[#EAF2EC] to-[#F7F5EE]"
        role="img"
        aria-label="رسم تفاعلي يوضح ارتفاع المباني وعرض الشارع وموضع الشجرة على الرصيف"
      >
        {/* Sun icon & rays */}
        <circle cx="290" cy="34" r="14" fill="#D99B26" opacity="0.9" />
        <line x1="274" y1="48" x2={treeX + 20} y2={groundY - 48} stroke="#D99B26" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.65" />
        <line x1="286" y1="54" x2={treeX + 55} y2={groundY - 12} stroke="#D99B26" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" />

        {/* Near Building (sidewalk side) */}
        {nearF > 0 ? (
          <g>
            <rect
              x="0"
              y={groundY - nearHeightPx}
              width={bldgLeftWidth}
              height={nearHeightPx}
              fill="#D4CEC0"
              stroke="#A9A18E"
            />
            {Array.from({ length: Math.min(nearF, 8) }).map((_, i) => (
              <g key={i}>
                <rect x="12" y={groundY - 10 - i * 11} width="14" height="6" rx="1" fill="#FBF9F4" />
                <rect x="36" y={groundY - 10 - i * 11} width="14" height="6" rx="1" fill="#FBF9F4" />
              </g>
            ))}
          </g>
        ) : (
          <text x="32" y={groundY - 8} textAnchor="middle" fontSize="10" fill="#5D6B62">
            فضاء مفتوح
          </text>
        )}

        {/* Opposite Building */}
        {farF > 0 ? (
          <g>
            <rect
              x={svgWidth - bldgRightWidth}
              y={groundY - farHeightPx}
              width={bldgRightWidth}
              height={farHeightPx}
              fill="#D4CEC0"
              stroke="#A9A18E"
            />
            {Array.from({ length: Math.min(farF, 8) }).map((_, i) => (
              <g key={i}>
                <rect x={svgWidth - 52} y={groundY - 10 - i * 11} width="14" height="6" rx="1" fill="#FBF9F4" />
                <rect x={svgWidth - 28} y={groundY - 10 - i * 11} width="14" height="6" rx="1" fill="#FBF9F4" />
              </g>
            ))}
          </g>
        ) : (
          <text x={svgWidth - 32} y={groundY - 8} textAnchor="middle" fontSize="10" fill="#5D6B62">
            فضاء مفتوح
          </text>
        )}

        {/* Ground */}
        <rect x="0" y={groundY} width={svgWidth} height="32" fill="#46524B" />
        {/* Sidewalk on tree side */}
        <rect
          x={bldgLeftWidth}
          y={groundY - 5}
          width={sidewalkPx}
          height="10"
          fill="#E5DEC9"
          stroke="#B5AC93"
        />
        {/* Opposite sidewalk */}
        <rect
          x={svgWidth - bldgRightWidth - Math.min(26, sidewalkPx * 0.7)}
          y={groundY - 5}
          width={Math.min(26, sidewalkPx * 0.7)}
          height="10"
          fill="#E5DEC9"
          stroke="#B5AC93"
        />
        {/* Road centerline */}
        <line
          x1={bldgLeftWidth + sidewalkPx + 14}
          y1={groundY + 14}
          x2={svgWidth - bldgRightWidth - 38}
          y2={groundY + 14}
          stroke="#FFFDF9"
          strokeWidth="2"
          strokeDasharray="10 8"
          opacity="0.7"
        />

        {/* Proposed tree silhouette */}
        <ellipse cx={treeX} cy={groundY - 3} rx="22" ry="4" fill="#144533" opacity="0.22" />
        <rect x={treeX - 3} y={groundY - 38} width="6" height="33" rx="2" fill="#6B4C35" />
        <circle cx={treeX} cy={groundY - 46} r="19" fill="#1F6B4E" />
        <circle cx={treeX - 11} cy={groundY - 42} r="12" fill="#2E8562" />
        <circle cx={treeX + 11} cy={groundY - 42} r="12" fill="#2E8562" />

        {/* Dimension labels */}
        <text x={bldgLeftWidth / 2} y={groundY + 20} textAnchor="middle" fontSize="10" fill="#F7F5EE">
          {nearFloors !== null ? `${formatArNumber(nearFloors * metersPerFloor)} م` : 'مبنى ١'}
        </text>
        <text x={svgWidth - bldgRightWidth / 2} y={groundY + 20} textAnchor="middle" fontSize="10" fill="#F7F5EE">
          {oppositeFloors !== null ? `${formatArNumber(oppositeFloors * metersPerFloor)} م` : 'مبنى ٢'}
        </text>
        <text x={bldgLeftWidth + sidewalkPx / 2} y={groundY - 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#144533">
          {sidewalkWidth !== null ? `رصيف ${formatArDecimal(sidewalkWidth)} م` : 'رصيف'}
        </text>
        <text x="240" y="207" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#F7F5EE">
          {streetWidth ? `عرض الشارع الكلي: ${formatArDecimal(streetWidth)} م` : 'عرض الشارع بين الواجهتين'}
        </text>
      </svg>
    </div>
  );
}
