import { useState } from 'react';
import type { TemplateMotif, WeddingTemplate } from '../../shared/types';
import { getSafeExternalUrl } from '../utils/whatsapp';

interface MotifGraphicProps {
  motif: TemplateMotif;
  color: string;
  secondary?: string;
  className?: string;
}

export function MotifGraphic({ motif, color, secondary, className = 'w-12 h-12' }: MotifGraphicProps) {
  const sec = secondary || color;
  switch (motif) {
    case 'ganesh':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 6L36 14H28L32 6Z" fill={color} fillOpacity="0.88" />
          <circle cx="32" cy="17" r="3" stroke={color} strokeWidth="1.2" />
          <path d="M22 24C22 19.5 26.5 16 32 16C37.5 16 42 19.5 42 24" stroke={color} strokeWidth="1.4" />
          <path
            d="M21 26C15 26 12 31 15 36C18 40 23 38 24 33M43 26C49 26 52 31 49 36C46 40 41 38 40 33"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M27 29C27 26 37 26 37 29C37 35 31 37 31 42C31 46 36 47 38 44C39.5 42 38 39 36 40"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M20 48C26 53 38 53 44 48" stroke={sec} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="32" cy="24" r="1.4" fill={sec} />
        </svg>
      );
    case 'lotus':
      return (
        <svg viewBox="0 0 80 52" className={className} fill="none" aria-hidden="true">
          <path d="M40 6C45 16 46 28 40 38C34 28 35 16 40 6Z" stroke={color} strokeWidth="1.4" fill={color} fillOpacity="0.14" />
          <path d="M40 38C29 33 23 23 24 12C33 17 38 27 40 38Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.09" />
          <path d="M40 38C51 33 57 23 56 12C47 17 42 27 40 38Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.09" />
          <path d="M40 38C24 40 13 34 8 24C21 24 32 30 40 38Z" stroke={sec} strokeWidth="1.2" />
          <path d="M40 38C56 40 67 34 72 24C59 24 48 30 40 38Z" stroke={sec} strokeWidth="1.2" />
          <path d="M22 44H58" stroke={color} strokeWidth="0.9" strokeOpacity="0.6" />
          <circle cx="40" cy="44" r="2" fill={color} />
        </svg>
      );
    case 'peacock':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 54V22" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="32" cy="22" rx="14" ry="18" stroke={color} strokeWidth="1.1" strokeDasharray="2 2" />
          <ellipse cx="32" cy="23" rx="9" ry="12" stroke={sec} strokeWidth="1.3" fill={sec} fillOpacity="0.16" />
          <circle cx="32" cy="24" r="4.5" fill={color} fillOpacity="0.9" />
          <circle cx="32" cy="24" r="2" fill="#0E2D38" />
          <path d="M22 42L32 34L42 42M18 32L32 25L46 32" stroke={color} strokeWidth="0.8" strokeOpacity="0.7" />
        </svg>
      );
    case 'temple':
      return (
        <svg viewBox="0 0 80 60" className={className} fill="none" aria-hidden="true">
          <path d="M40 4L44 10H36L40 4Z" fill={color} />
          <path d="M32 10H48L52 20H28L32 10Z" stroke={color} strokeWidth="1.2" />
          <path d="M24 20H56L60 32H20L24 20Z" stroke={color} strokeWidth="1.2" />
          <path d="M16 32H64V52H16V32Z" stroke={color} strokeWidth="1.3" />
          <path d="M33 52V40C33 36.5 36 34 40 34C44 34 47 36.5 47 40V52" stroke={sec} strokeWidth="1.4" />
          <path d="M24 38V48M56 38V48" stroke={color} strokeWidth="1" />
        </svg>
      );
    case 'jharokha':
      return (
        <svg viewBox="0 0 80 56" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 52V28C12 18 22 14 28 11C34 8 38 4 40 2C42 4 46 8 52 11C58 14 68 18 68 28V52"
            stroke={color}
            strokeWidth="1.4"
          />
          <path
            d="M19 52V30C19 22 27 18 32 16C36 14 39 11 40 9C41 11 44 14 48 16C53 18 61 22 61 30V52"
            stroke={sec}
            strokeWidth="0.9"
            strokeOpacity="0.8"
          />
          <path d="M6 52H74" stroke={color} strokeWidth="1.2" />
          <circle cx="40" cy="22" r="2.5" fill={color} />
        </svg>
      );
    case 'mandap':
      return (
        <svg viewBox="0 0 84 60" className={className} fill="none" aria-hidden="true">
          <path d="M42 6C28 10 18 16 12 22H72C66 16 56 10 42 6Z" stroke={color} strokeWidth="1.4" fill={color} fillOpacity="0.1" />
          <path d="M18 22V54M66 22V54M24 22V54M60 22V54" stroke={color} strokeWidth="1.2" />
          <path d="M18 24Q30 34 42 24Q54 34 66 24" stroke={sec} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M12 54H72" stroke={color} strokeWidth="1.4" />
          <circle cx="42" cy="40" r="3" stroke={sec} strokeWidth="1.2" />
        </svg>
      );
    case 'marigold':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="5"
              ry="10"
              transform={`rotate(${deg} 32 32)`}
              stroke={color}
              strokeWidth="1.2"
              fill={color}
              fillOpacity="0.12"
            />
          ))}
          <circle cx="32" cy="32" r="6" fill={sec} fillOpacity="0.85" />
          <circle cx="32" cy="32" r="2.5" fill={color} />
        </svg>
      );
    case 'sunburst':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="10" stroke={color} strokeWidth="1.3" />
          <circle cx="32" cy="32" r="4.5" fill={color} fillOpacity="0.8" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="6"
              x2="32"
              y2={deg % 60 === 0 ? '18' : '14'}
              stroke={color}
              strokeWidth={deg % 60 === 0 ? '1.3' : '0.9'}
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </svg>
      );
    case 'royal-crest':
    case 'floral-garland':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none" aria-hidden="true">
          <path d="M40 6L46 18L40 24L34 18L40 6Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.18" />
          <path d="M36 24C24 24 14 20 8 14M44 24C56 24 66 20 72 14" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M36 28C26 32 16 34 10 30M44 28C54 32 64 34 70 30" stroke={sec} strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="40" cy="32" r="2.2" fill={color} />
          <circle cx="24" cy="21" r="1.5" fill={sec} />
          <circle cx="56" cy="21" r="1.5" fill={sec} />
        </svg>
      );
    // Islamic & Muslim motifs (strictly separate from Hindu motifs)
    case 'crescent':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M39 11C27 11 17 20.8 17 33C17 45.2 27 55 39 55C43.5 55 47.6 53.7 51 51.4C48.5 52 45.9 52.3 43.2 52C31.5 50.6 24 39.8 25.4 28.2C26.4 19.6 32.1 13 39 11Z"
            fill={color}
            fillOpacity="0.92"
          />
          <path d="M44 20L45.8 24.4L50.5 24.8L46.9 27.9L48 32.5L44 30L40 32.5L41.1 27.9L37.5 24.8L42.2 24.4L44 20Z" fill={sec} />
          <circle cx="26" cy="14" r="1.2" fill={color} fillOpacity="0.7" />
          <circle cx="52" cy="40" r="1" fill={color} fillOpacity="0.7" />
        </svg>
      );
    case 'geometric-star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="16" y="16" width="32" height="32" stroke={color} strokeWidth="1.4" />
          <rect x="16" y="16" width="32" height="32" stroke={color} strokeWidth="1.4" transform="rotate(45 32 32)" />
          <circle cx="32" cy="32" r="7" stroke={sec} strokeWidth="1.2" />
          <circle cx="32" cy="32" r="2.5" fill={color} />
        </svg>
      );
    case 'islamic-arch':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M16 56V30C16 20 26 14 32 8C38 14 48 20 48 30V56" stroke={color} strokeWidth="1.5" />
          <path d="M22 56V32C22 25 28 20 32 16C36 20 42 25 42 32V56" stroke={sec} strokeWidth="0.95" />
          <path d="M10 56H54" stroke={color} strokeWidth="1.2" />
          <circle cx="32" cy="27" r="2" fill={color} />
        </svg>
      );
    case 'mosque':
      return (
        <svg viewBox="0 0 88 60" className={className} fill="none" aria-hidden="true">
          <path d="M44 8V13" stroke={color} strokeWidth="1.2" />
          <path d="M44 13C30 18 26 28 26 36H62C62 28 58 18 44 13Z" stroke={color} strokeWidth="1.4" fill={color} fillOpacity="0.12" />
          <path d="M14 54V22L17 16L20 22V54M68 54V22L71 16L74 22V54" stroke={color} strokeWidth="1.2" />
          <path d="M26 36V54H62V36" stroke={color} strokeWidth="1.2" />
          <path d="M38 54V45C38 42 40.5 40 44 40C47.5 40 50 42 50 45V54" stroke={sec} strokeWidth="1.3" />
          <path d="M8 54H80" stroke={color} strokeWidth="1.3" />
        </svg>
      );
    case 'mughal-dome':
      return (
        <svg viewBox="0 0 84 60" className={className} fill="none" aria-hidden="true">
          <path d="M42 6V12" stroke={color} strokeWidth="1.2" />
          <path d="M24 38C22 26 30 17 42 12C54 17 62 26 60 38H24Z" stroke={color} strokeWidth="1.4" fill={color} fillOpacity="0.11" />
          <path d="M16 38H68V52H16V38Z" stroke={sec} strokeWidth="1.2" />
          <path d="M35 52V44C35 41 38 39 42 39C46 39 49 41 49 44V52" stroke={color} strokeWidth="1.2" />
          <path d="M22 44V52M62 44V52" stroke={sec} strokeWidth="1" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 48 64" className={className} fill="none" aria-hidden="true">
          <line x1="24" y1="2" x2="24" y2="12" stroke={color} strokeWidth="1.2" />
          <path d="M18 18C18 14 21 12 24 12C27 12 30 14 30 18H18Z" stroke={color} strokeWidth="1.2" />
          <path d="M15 18H33L31 44H17L15 18Z" stroke={color} strokeWidth="1.4" fill={color} fillOpacity="0.1" />
          <path d="M24 24L27 31L24 38L21 31L24 24Z" fill={sec} fillOpacity="0.7" />
          <path d="M17 44L24 52L31 44" stroke={color} strokeWidth="1.2" />
        </svg>
      );
    case 'olive-floral':
      return (
        <svg viewBox="0 0 80 44" className={className} fill="none" aria-hidden="true">
          <path d="M10 34Q40 12 70 34" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="26" cy="21" rx="6" ry="3" transform="rotate(-24 26 21)" stroke={color} strokeWidth="1" fill={color} fillOpacity="0.18" />
          <ellipse cx="54" cy="21" rx="6" ry="3" transform="rotate(24 54 21)" stroke={color} strokeWidth="1" fill={color} fillOpacity="0.18" />
          <circle cx="40" cy="18" r="4" stroke={sec} strokeWidth="1.2" fill={sec} fillOpacity="0.2" />
          <circle cx="40" cy="18" r="1.4" fill={sec} />
        </svg>
      );
    case 'emerald-peacock':
    case 'calligraphy':
    case 'arabesque':
    default:
      return (
        <svg viewBox="0 0 72 48" className={className} fill="none" aria-hidden="true">
          <path d="M8 24H24M48 24H64" stroke={color} strokeWidth="1" strokeOpacity="0.75" />
          <path d="M36 6L46 24L36 42L26 24L36 6Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.1" />
          <path d="M36 12L42 24L36 36L30 24L36 12Z" stroke={sec} strokeWidth="1" />
          <circle cx="36" cy="24" r="2.2" fill={color} />
        </svg>
      );
  }
}

interface InvitationArtworkProps {
  template: WeddingTemplate;
  compact?: boolean;
}

export function InvitationArtwork({ template, compact = false }: InvitationArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { palette, layoutStyle, motif, typographyVariant, preview, category } = template;
  const safeCover = getSafeExternalUrl(template.coverImage);
  const hasPhoto = Boolean(safeCover) && !imgFailed;

  const isSplitDarkText = layoutStyle === 'split-editorial';
  const nameSize = compact ? 'text-[1.45rem] sm:text-[1.55rem]' : 'text-3xl sm:text-4xl';
  const fontStyle =
    typographyVariant === 'imperial-caps'
      ? 'uppercase tracking-[0.14em] font-semibold'
      : typographyVariant === 'editorial-italic'
      ? 'italic font-medium tracking-[0.02em]'
      : typographyVariant === 'refined-modern'
      ? 'font-medium tracking-[0.04em]'
      : 'font-semibold tracking-[0.02em]';

  // Split couple first names for crisp, uncrowded poster composition
  const brideFirst = (preview.brideName || 'Bride').split(' ')[0];
  const groomFirst = (preview.groomName || 'Groom').split(' ')[0];
  const isArabic = /[\u0600-\u06FF]/.test(preview.openingInvocation);

  // Subtle background geometry overlay unique to each layoutStyle
  const renderBackdropPattern = () => {
    if (layoutStyle === 'lattice-overlay') {
      return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.11] pointer-events-none" aria-hidden="true">
          <defs>
            <pattern id={`girih-${template.id}`} width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M24 2L46 24L24 46L2 24Z" fill="none" stroke={palette.accent} strokeWidth="0.9" />
              <rect x="10" y="10" width="28" height="28" fill="none" stroke={palette.accent} strokeWidth="0.7" />
              <circle cx="24" cy="24" r="3" fill={palette.accent} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#girih-${template.id})`} />
        </svg>
      );
    }
    if (layoutStyle === 'marble-inlay') {
      return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.25] pointer-events-none" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 90 Q120 140 300 40" stroke={palette.accent} strokeWidth="1" fill="none" />
          <path d="M0 310 Q160 220 300 350" stroke={palette.accent} strokeWidth="0.8" fill="none" />
          <path d="M40 0 L260 400" stroke={palette.border} strokeWidth="0.7" fill="none" />
          <path d="M280 0 L60 400" stroke={palette.border} strokeWidth="0.5" fill="none" />
        </svg>
      );
    }
    if (layoutStyle === 'celestial-night') {
      return (
        <svg className="absolute inset-0 w-full h-full opacity-55 pointer-events-none" viewBox="0 0 300 400" aria-hidden="true">
          {[
            [40, 44, 1.8], [260, 56, 1.4], [85, 82, 1.2], [218, 110, 1.9],
            [35, 190, 1.2], [265, 220, 1.5], [52, 320, 1.4], [245, 340, 1.8],
            [150, 32, 1.2], [112, 355, 1.1],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={palette.accent} fillOpacity="0.85" />
          ))}
        </svg>
      );
    }
    return null;
  };

  // Unique outer architectural frame per card layoutStyle
  const renderFrame = () => {
    switch (layoutStyle) {
      case 'arch-majestic':
        return (
          <svg className="absolute inset-3 w-[calc(100%-24px)] h-[calc(100%-24px)] pointer-events-none" viewBox="0 0 260 360" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 352V108C8 56 80 26 130 6C180 26 252 56 252 108V352H8Z" stroke={palette.border} strokeWidth="1.4" fill="none" />
            <path d="M16 344V112C16 66 84 36 130 17C176 36 244 66 244 112V344H16Z" stroke={palette.accent} strokeWidth="0.7" strokeOpacity="0.7" fill="none" />
          </svg>
        );
      case 'scallop-frame':
        return (
          <div className="absolute inset-3 pointer-events-none border" style={{ borderColor: palette.border }}>
            <div className="absolute inset-1.5 border" style={{ borderColor: palette.accent, opacity: 0.65 }} />
            <div className="absolute -top-px -left-px w-5 h-5 border-b border-r rounded-br-full" style={{ borderColor: palette.accent }} />
            <div className="absolute -top-px -right-px w-5 h-5 border-b border-l rounded-bl-full" style={{ borderColor: palette.accent }} />
            <div className="absolute -bottom-px -left-px w-5 h-5 border-t border-r rounded-tr-full" style={{ borderColor: palette.accent }} />
            <div className="absolute -bottom-px -right-px w-5 h-5 border-t border-l rounded-tl-full" style={{ borderColor: palette.accent }} />
          </div>
        );
      case 'diamond-center':
        return (
          <div className="absolute inset-4 pointer-events-none flex items-center justify-center">
            <div className="w-[88%] h-[78%] rotate-45 border" style={{ borderColor: palette.border, opacity: 0.4 }} />
            <div className="absolute inset-0 border" style={{ borderColor: palette.border, opacity: 0.7 }} />
          </div>
        );
      case 'palace-pillars':
        return (
          <svg className="absolute inset-2.5 w-[calc(100%-20px)] h-[calc(100%-20px)] pointer-events-none" viewBox="0 0 260 360" preserveAspectRatio="none" aria-hidden="true">
            <rect x="6" y="6" width="248" height="348" stroke={palette.border} strokeWidth="1.2" fill="none" />
            <line x1="22" y1="22" x2="22" y2="338" stroke={palette.accent} strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="238" y1="22" x2="238" y2="338" stroke={palette.accent} strokeWidth="1.5" strokeOpacity="0.65" />
            <path d="M22 44H238M22 320H238" stroke={palette.border} strokeWidth="0.9" strokeOpacity="0.7" />
          </svg>
        );
      case 'botanical-corners':
        return (
          <div className="absolute inset-3.5 border pointer-events-none" style={{ borderColor: palette.border }}>
            <svg viewBox="0 0 40 40" className="absolute -top-1 -left-1 w-9 h-9" fill="none" aria-hidden="true">
              <path d="M4 34C4 16 16 4 34 4" stroke={palette.accent} strokeWidth="1.2" />
              <circle cx="14" cy="14" r="3" fill={palette.secondary} fillOpacity="0.55" />
              <circle cx="23" cy="9" r="2" fill={palette.accent} fillOpacity="0.65" />
            </svg>
            <svg viewBox="0 0 40 40" className="absolute -top-1 -right-1 w-9 h-9 -scale-x-100" fill="none" aria-hidden="true">
              <path d="M4 34C4 16 16 4 34 4" stroke={palette.accent} strokeWidth="1.2" />
              <circle cx="14" cy="14" r="3" fill={palette.secondary} fillOpacity="0.55" />
              <circle cx="23" cy="9" r="2" fill={palette.accent} fillOpacity="0.65" />
            </svg>
            <svg viewBox="0 0 40 40" className="absolute -bottom-1 -left-1 w-9 h-9 -scale-y-100" fill="none" aria-hidden="true">
              <path d="M4 34C4 16 16 4 34 4" stroke={palette.accent} strokeWidth="1.2" />
              <circle cx="14" cy="14" r="3" fill={palette.secondary} fillOpacity="0.55" />
            </svg>
            <svg viewBox="0 0 40 40" className="absolute -bottom-1 -right-1 w-9 h-9 -scale-x-100 -scale-y-100" fill="none" aria-hidden="true">
              <path d="M4 34C4 16 16 4 34 4" stroke={palette.accent} strokeWidth="1.2" />
              <circle cx="14" cy="14" r="3" fill={palette.secondary} fillOpacity="0.55" />
            </svg>
          </div>
        );
      case 'minimal-border':
        return (
          <div className="absolute inset-5 border pointer-events-none" style={{ borderColor: palette.border }} />
        );
      case 'asymmetric-modern':
        return (
          <>
            <div className="absolute top-4 left-4 right-10 bottom-10 border pointer-events-none" style={{ borderColor: palette.border }} />
            <div className="absolute top-10 left-10 right-4 bottom-4 border pointer-events-none" style={{ borderColor: palette.accent, opacity: 0.45 }} />
          </>
        );
      case 'split-editorial':
        return (
          <div
            className="absolute bottom-0 left-0 right-0 h-[34%] pointer-events-none"
            style={{ backgroundColor: palette.surface }}
          />
        );
      case 'calligraphy-band':
        return (
          <>
            <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: palette.border }} />
            <div
              className="absolute top-[20%] left-0 right-0 h-14 pointer-events-none border-y"
              style={{ borderColor: palette.border, backgroundColor: `${palette.accent}12` }}
            />
          </>
        );
      default:
        return (
          <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: palette.border }}>
            <div className="absolute inset-1.5 border" style={{ borderColor: palette.accent, opacity: 0.5 }} />
          </div>
        );
    }
  };

  // Special hero-image backed cards (for the 4 signature generated card photos)
  if (hasPhoto) {
    return (
      <div
        className="relative w-full h-full overflow-hidden flex flex-col justify-between items-center text-center"
        style={{ backgroundColor: palette.bg }}
      >
        <img
          src={safeCover}
          alt={template.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Measured scrim ensuring crisp WCAG text legibility over photography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              category === 'hindu' && template.id === 'hindu-10'
                ? 'linear-gradient(180deg, rgba(250,243,240,0.45) 0%, rgba(250,243,240,0.88) 42%, rgba(250,243,240,0.82) 72%, rgba(250,243,240,0.6) 100%)'
                : template.id === 'muslim-17'
                ? 'linear-gradient(180deg, rgba(248,244,236,0.35) 0%, rgba(248,244,236,0.86) 44%, rgba(248,244,236,0.84) 72%, rgba(248,244,236,0.5) 100%)'
                : 'linear-gradient(180deg, rgba(16,12,12,0.28) 0%, rgba(16,12,12,0.68) 45%, rgba(16,12,12,0.72) 76%, rgba(16,12,12,0.52) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 py-8">
          <span
            className={`text-xs mb-2 ${isArabic ? 'font-arabic text-base' : 'tracking-[0.06em]'}`}
            style={{
              color:
                template.id === 'hindu-10' || template.id === 'muslim-17'
                  ? palette.accent
                  : '#EBD197',
            }}
          >
            {preview.openingInvocation}
          </span>
          <span
            className="text-[11px] uppercase tracking-[0.2em] mb-3 opacity-85"
            style={{
              color:
                template.id === 'hindu-10' || template.id === 'muslim-17'
                  ? palette.mutedText
                  : '#F3EAD8',
            }}
          >
            {category === 'hindu' ? 'Shubh Vivah' : 'Nikah Invitation'}
          </span>
          <div
            className={`font-display leading-[1.08] ${nameSize} ${fontStyle}`}
            style={{
              color:
                template.id === 'hindu-10' || template.id === 'muslim-17'
                  ? palette.text
                  : '#FFF9EF',
            }}
          >
            <span>{brideFirst}</span>
            <span
              className="block my-0.5 text-lg font-normal italic"
              style={{
                color:
                  template.id === 'hindu-10' || template.id === 'muslim-17'
                    ? palette.accent
                    : '#E6C67D',
              }}
            >
              &amp;
            </span>
            <span>{groomFirst}</span>
          </div>
          <div
            className="w-10 h-px my-3.5"
            style={{
              backgroundColor:
                template.id === 'hindu-10' || template.id === 'muslim-17'
                  ? palette.accent
                  : '#E6C67D',
            }}
          />
          <p
            className="text-[11px] tracking-[0.08em]"
            style={{
              color:
                template.id === 'hindu-10' || template.id === 'muslim-17'
                  ? palette.mutedText
                  : '#F3EAD8',
            }}
          >
            {preview.weddingDate.replace(/^[A-Za-z]+,\s*/, '')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden flex flex-col items-center justify-between text-center select-none"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {renderBackdropPattern()}
      {renderFrame()}

      {/* Top Invocation & Motif */}
      <div className={`relative z-10 flex flex-col items-center w-full ${compact ? 'pt-7 px-6' : 'pt-10 px-8'}`}>
        {layoutStyle !== 'calligraphy-band' && (
          <MotifGraphic
            motif={motif}
            color={palette.accent}
            secondary={palette.secondary}
            className={compact ? 'w-11 h-9 mb-2' : 'w-16 h-12 mb-3'}
          />
        )}
        <p
          className={`leading-tight ${
            isArabic
              ? compact
                ? 'font-arabic text-[17px]'
                : 'font-arabic text-2xl'
              : compact
              ? 'font-display text-[12px] tracking-[0.08em]'
              : 'font-display text-base tracking-[0.1em]'
          } ${layoutStyle === 'calligraphy-band' ? 'mt-5 mb-2' : ''}`}
          style={{ color: palette.accent }}
        >
          {preview.openingInvocation}
        </p>
      </div>

      {/* Center Couple Lockup */}
      <div className="relative z-10 flex flex-col items-center px-6 my-auto">
        <span
          className="text-[10px] tracking-[0.22em] uppercase mb-2 opacity-80"
          style={{ color: palette.mutedText }}
        >
          {category === 'hindu' ? 'Wedding Celebration' : 'Nikah Ceremony'}
        </span>
        <div className={`font-display leading-[1.06] ${nameSize} ${fontStyle}`}>
          <span className="block">{brideFirst}</span>
          <span
            className="block my-0.5 text-base font-normal italic"
            style={{ color: palette.accent }}
          >
            &amp;
          </span>
          <span className="block">{groomFirst}</span>
        </div>
        <div className="w-10 h-px mt-3.5" style={{ backgroundColor: palette.accent, opacity: 0.7 }} />
      </div>

      {/* Bottom Date & Venue */}
      <div
        className={`relative z-10 w-full ${compact ? 'pb-6 px-6' : 'pb-9 px-8'}`}
        style={{
          color: isSplitDarkText ? '#FAF5EB' : palette.mutedText,
        }}
      >
        <p className="text-[11px] font-medium tracking-[0.06em]">
          {preview.weddingDate.replace(/^[A-Za-z]+,\s*/, '')}
        </p>
        <p className="text-[10px] mt-0.5 opacity-85 truncate">
          {preview.venue}
        </p>
      </div>
    </div>
  );
}
