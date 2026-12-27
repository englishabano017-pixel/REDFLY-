import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { SiteSettings, ThemeSettings } from '../../shared/types';
import { getSafeExternalUrl } from '../utils/whatsapp';

interface HeroSectionProps {
  settings: SiteSettings;
  theme: ThemeSettings;
  totalDesigns: number;
  onExplore: () => void;
  onCreateInvitation: () => void;
}

export function HeroSection({
  settings,
  theme,
  totalDesigns,
  onExplore,
  onCreateInvitation,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeHero = getSafeExternalUrl(settings.heroImage);
  const isOutlineBtn = theme.buttonStyle === 'editorial-outline';

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden border-b"
      style={{ borderColor: 'var(--rf-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center animate-rf-fade-up">
            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-8" style={{ backgroundColor: 'var(--rf-accent)' }} />
              <p
                className="text-xs tracking-[0.18em] uppercase font-medium"
                style={{ color: 'var(--rf-accent)' }}
              >
                {settings.tagline}
              </p>
            </div>

            <h1
              className="font-display font-semibold text-balance leading-[1.06] tracking-[-0.01em]"
              style={{
                color: 'var(--rf-primary)',
                fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)',
              }}
            >
              {settings.heroHeading}
            </h1>

            <p
              className="mt-6 text-base sm:text-lg leading-relaxed max-w-xl"
              style={{ color: 'var(--rf-muted)' }}
            >
              {settings.heroSubheading}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onExplore}
                className="px-7 py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer rf-btn-radius"
                style={{
                  backgroundColor: isOutlineBtn ? 'transparent' : 'var(--rf-primary)',
                  color: isOutlineBtn ? 'var(--rf-primary)' : '#FAF6EE',
                  border: `1px solid var(--rf-primary)`,
                }}
              >
                <span>Explore Wedding Designs</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onCreateInvitation}
                className="px-7 py-3.5 text-sm font-medium inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors hover:bg-black/[0.03] cursor-pointer rf-btn-radius border"
                style={{
                  borderColor: 'var(--rf-border)',
                  color: 'var(--rf-text)',
                  backgroundColor: 'var(--rf-surface)',
                }}
              >
                Create Your Invitation
              </button>
            </div>

            <p className="mt-6 text-xs tracking-[0.06em]" style={{ color: 'var(--rf-muted)' }}>
              {settings.finalBrandMessage}
            </p>
          </div>

          {/* Signature Hero Visual Column */}
          <div className="lg:col-span-6 flex items-stretch justify-center lg:justify-end">
            <div className="relative w-full max-w-lg lg:max-w-none flex-1">
              {/* Decorative fine gold offset frame */}
              <div
                className="hidden sm:block absolute -top-3 -right-3 bottom-3 left-3 border pointer-events-none"
                style={{ borderColor: 'var(--rf-accent)', opacity: 0.55 }}
                aria-hidden="true"
              />
              <div
                className="relative w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden luxury-shadow border"
                style={{
                  borderColor: 'var(--rf-border)',
                  backgroundColor: '#3B1018',
                }}
              >
                {safeHero && !imgFailed ? (
                  <img
                    src={safeHero}
                    alt={`${settings.brandName} luxury digital wedding invitation suite`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-10 text-center"
                    style={{
                      background: 'linear-gradient(155deg, #4E0E18 0%, #26070C 100%)',
                      color: '#FAF3E7',
                    }}
                  >
                    <p className="font-display text-3xl tracking-[0.14em] uppercase">{settings.brandName}</p>
                    <p className="mt-2 text-sm opacity-80">{settings.tagline}</p>
                  </div>
                )}

                {/* Subtle bottom scrim caption inside frame */}
                <div
                  className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex items-end justify-between gap-4"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(24, 10, 13, 0.82) 0%, rgba(24, 10, 13, 0.38) 55%, transparent 100%)',
                  }}
                >
                  <div>
                    <p className="font-display text-xl sm:text-2xl text-[#FCF7EE] leading-snug">
                      Hindu &amp; Muslim Heritage Suites
                    </p>
                    <p className="text-xs text-[#E5D4B6] mt-1">
                      Interactive digital previews tailored for WhatsApp sharing
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Trust Highlights Row below the split */}
        <div
          className="mt-14 pt-8 border-t grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8"
          style={{ borderColor: 'var(--rf-border)' }}
        >
          {[
            { title: `${totalDesigns}+ Exclusive Wedding Designs`, sub: 'Curated Hindu & Muslim editions' },
            { title: 'Personalized Invitations', sub: 'Names, families, maps & schedule' },
            { title: 'WhatsApp Ordering', sub: 'Direct, effortless order messaging' },
            { title: 'Premium Digital Experience', sub: 'Crafted mobile-first for every guest' },
          ].map((item) => (
            <div key={item.title} className="min-w-0">
              <p className="font-display text-lg font-semibold leading-snug" style={{ color: 'var(--rf-primary)' }}>
                {item.title}
              </p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
