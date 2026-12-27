import {
  CalendarHeart,
  CheckCircle2,
  Crown,
  Film,
  Flame,
  Flower2,
  Gem,
  Mail,
  MessageCircle,
  Moon,
  Music,
  Palette,
  Star,
  Sun,
  Users,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { SiteSettings, WeddingService } from '../../shared/types';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const ICON_MAP: Record<string, LucideIcon> = {
  Mail,
  Flame,
  Moon,
  Film,
  CalendarHeart,
  Video,
  Sun,
  Flower2,
  Music,
  Gem,
  Star,
  CheckCircle2,
  Palette,
  Users,
  Crown,
};

interface ServicesSectionProps {
  services: WeddingService[];
  settings: SiteSettings;
}

export function ServicesSection({ services, settings }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="py-16 sm:py-24 border-b"
      style={{
        backgroundColor: 'var(--rf-surface)',
        borderColor: 'var(--rf-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p
              className="text-xs tracking-[0.18em] uppercase font-medium mb-3"
              style={{ color: 'var(--rf-accent)' }}
            >
              Bespoke Craftsmanship
            </p>
            <h2
              className="font-display font-semibold text-balance leading-[1.1]"
              style={{
                color: 'var(--rf-primary)',
                fontSize: 'clamp(2rem, 3.6vw, 3rem)',
              }}
            >
              Our Premium Services
            </h2>
          </div>

          <p className="text-sm max-w-sm leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
            Every ceremony in your wedding weekend deserves a cohesive invitation designed with care and sent effortlessly on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 border-t" style={{ borderColor: 'var(--rf-border)' }}>
          {services.map((service, idx) => {
            const IconComponent = ICON_MAP[service.icon] || Crown;
            const waUrl = buildWhatsAppUrl(
              settings.whatsappNumber,
              `Hello ${settings.brandName}, I would like to enquire about "${service.title}".`
            );

            return (
              <div
                key={service.id}
                className="py-7 border-b flex flex-col justify-between gap-4"
                style={{ borderColor: 'var(--rf-border)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <IconComponent
                        className="w-5 h-5 shrink-0"
                        style={{ color: 'var(--rf-accent)' }}
                        strokeWidth={1.6}
                      />
                      <span
                        className="text-xs font-medium tabular-nums"
                        style={{ color: 'var(--rf-muted)' }}
                      >
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                    </div>
                    {service.price && (
                      <span
                        className="text-xs font-medium tabular-nums"
                        style={{ color: 'var(--rf-primary)' }}
                      >
                        {service.price}
                      </span>
                    )}
                  </div>

                  <h3
                    className="font-display text-2xl font-semibold leading-snug"
                    style={{ color: 'var(--rf-primary)' }}
                  >
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
                    {service.description}
                  </p>
                </div>

                <div>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-75 py-1"
                    style={{ color: 'var(--rf-emerald)' }}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
