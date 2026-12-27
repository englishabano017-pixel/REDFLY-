import { getSafeExternalUrl } from '../utils/whatsapp';

interface BrandMarkProps {
  brandName?: string;
  logoUrl?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({
  brandName = 'RED FLY',
  logoUrl,
  variant = 'dark',
  size = 'md',
}: BrandMarkProps) {
  const safeLogo = getSafeExternalUrl(logoUrl);
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const textClass =
    size === 'sm'
      ? 'text-lg tracking-[0.18em]'
      : size === 'lg'
      ? 'text-2xl tracking-[0.22em]'
      : 'text-xl tracking-[0.2em]';
  const strokeColor = variant === 'light' ? '#E4C37A' : 'var(--rf-accent)';
  const fillColor = variant === 'light' ? '#FAF5EB' : 'var(--rf-primary)';
  const wordmarkColor = variant === 'light' ? '#FAF5EB' : 'var(--rf-primary)';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {safeLogo ? (
        <img
          src={safeLogo}
          alt={brandName}
          referrerPolicy="no-referrer"
          className={`${iconSize} object-contain shrink-0`}
        />
      ) : (
        <svg
          viewBox="0 0 48 48"
          className={`${iconSize} shrink-0`}
          fill="none"
          aria-hidden="true"
        >
          {/* Outer fine diamond crest */}
          <path
            d="M24 3L45 24L24 45L3 24L24 3Z"
            stroke={strokeColor}
            strokeWidth="1.25"
          />
          <path
            d="M24 7L41 24L24 41L7 24L24 7Z"
            stroke={strokeColor}
            strokeWidth="0.65"
            strokeOpacity="0.65"
          />
          {/* Stylized royal butterfly / wedding crest wings */}
          <path
            d="M24 23C21 15 13 12 11 17C9.5 20.5 14 23.5 20 24.5C15 26 13 29.5 15.5 32C18 34.5 22 30.5 24 26.5"
            fill={fillColor}
            fillOpacity="0.92"
            stroke={strokeColor}
            strokeWidth="0.85"
          />
          <path
            d="M24 23C27 15 35 12 37 17C38.5 20.5 34 23.5 28 24.5C33 26 35 29.5 32.5 32C30 34.5 26 30.5 24 26.5"
            fill={fillColor}
            fillOpacity="0.92"
            stroke={strokeColor}
            strokeWidth="0.85"
          />
          {/* Delicate center spire */}
          <path d="M24 14V34" stroke={strokeColor} strokeWidth="1" strokeLinecap="round" />
          <circle cx="24" cy="13" r="1.4" fill={strokeColor} />
        </svg>
      )}
      <span
        className={`font-display font-semibold uppercase leading-none ${textClass}`}
        style={{ color: wordmarkColor }}
      >
        {brandName}
      </span>
    </span>
  );
}
