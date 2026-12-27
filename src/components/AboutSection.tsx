import { useState } from 'react';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../../shared/types';
import { buildWhatsAppUrl, getSafeExternalUrl } from '../utils/whatsapp';

interface AboutSectionProps {
  settings: SiteSettings;
}

export function AboutSection({ settings }: AboutSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeAboutImage = getSafeExternalUrl(settings.aboutImage);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappGreeting || `Hello ${settings.brandName}, I would like to speak with your wedding invitation studio.`
  );

  return (
    <section
      id="about"
      className="py-16 sm:py-24 border-b"
      style={{
        backgroundColor: 'var(--rf-surface)',
        borderColor: 'var(--rf-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Atelier Photography */}
          <div className="lg:col-span-6 flex items-stretch">
            <div
              className="relative w-full min-h-[300px] sm:min-h-[380px] overflow-hidden border luxury-card-shadow"
              style={{ borderColor: 'var(--rf-border)', backgroundColor: '#2B1F1B' }}
            >
              {safeAboutImage && !imgFailed ? (
                <img
                  src={safeAboutImage}
                  alt={`${settings.brandName} wedding invitation studio table`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10 text-center text-[#F5EDE1]">
                  <span className="font-display text-3xl">{settings.brandName} Atelier</span>
                </div>
              )}
            </div>
          </div>

          {/* Story Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p
              className="text-xs tracking-[0.18em] uppercase font-medium mb-3"
              style={{ color: 'var(--rf-accent)' }}
            >
              About {settings.brandName}
            </p>
            <h2
              className="font-display font-semibold text-balance leading-[1.12]"
              style={{
                color: 'var(--rf-primary)',
                fontSize: 'clamp(1.9rem, 3.3vw, 2.85rem)',
              }}
            >
              {settings.aboutHeading}
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
              {settings.aboutBody}
            </p>

            <p
              className="mt-6 font-display italic text-2xl"
              style={{ color: 'var(--rf-primary)' }}
            >
              &ldquo;{settings.aboutQuote}&rdquo;
            </p>

            {/* Contact & WhatsApp Support Block */}
            <div
              id="contact"
              className="mt-9 pt-7 border-t space-y-3"
              style={{ borderColor: 'var(--rf-border)' }}
            >
              <p className="text-xs tracking-[0.16em] uppercase font-medium" style={{ color: 'var(--rf-accent)' }}>
                Direct Studio Concierge
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 rf-btn-radius whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--rf-emerald)',
                    color: '#FAF6EE',
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Chat on WhatsApp Support</span>
                </a>

                <div className="text-xs space-y-1" style={{ color: 'var(--rf-muted)' }}>
                  {settings.contactEmail && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>{settings.contactEmail}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{settings.contactLocation}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
