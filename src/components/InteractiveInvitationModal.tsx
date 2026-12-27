import { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  MailOpen,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { SiteSettings, WeddingTemplate } from '../../shared/types';
import { buildWhatsAppUrl, getSafeExternalUrl } from '../utils/whatsapp';
import { InvitationArtwork, MotifGraphic } from './InvitationArtwork';

interface InteractiveInvitationModalProps {
  template: WeddingTemplate | null;
  settings: SiteSettings;
  onClose: () => void;
  onOrder: (template: WeddingTemplate) => void;
}

export function InteractiveInvitationModal({
  template,
  settings,
  onClose,
  onOrder,
}: InteractiveInvitationModalProps) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    setOpened(false);
    if (!template) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [template, onClose]);

  if (!template) return null;

  const { palette, preview, category, motif } = template;
  const isArabic = /[\u0600-\u06FF]/.test(preview.openingInvocation);
  const safeMapsUrl = getSafeExternalUrl(preview.mapsUrl);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}, I viewed the "${template.name}" (${category === 'hindu' ? 'Hindu' : 'Muslim'}) interactive demo and would like to personalize it for our wedding.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#160F10]/90 backdrop-blur-sm animate-rf-fade"
      role="dialog"
      aria-modal="true"
      aria-label={`${template.name} interactive invitation preview`}
    >
      {/* Top Preview Bar */}
      <div className="shrink-0 h-14 px-4 sm:px-6 flex items-center justify-between border-b border-white/15 bg-[#1B1113]/95 text-[#FAF5EC]">
        <div className="min-w-0">
          <p className="font-display text-base sm:text-lg font-medium truncate leading-tight">
            {template.name}
          </p>
          <p className="text-[11px] text-[#D7C6AA] truncate">
            {category === 'hindu' ? 'Hindu Wedding Invitation' : 'Muslim Nikah Invitation'} · Interactive Preview
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOrder(template)}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium cursor-pointer rf-btn-radius transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#C59A4B', color: '#1E1113' }}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Order This Design</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close invitation preview"
            className="h-10 w-10 inline-flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Phone-Like Luxury Digital Invitation Canvas */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-6 sm:py-8">
        <div
          className="mx-auto w-full max-w-[460px] overflow-hidden shadow-2xl border"
          style={{
            backgroundColor: palette.bg,
            color: palette.text,
            borderColor: `${palette.border}99`,
          }}
        >
          {!opened ? (
            /* 1. Opening Cover Screen */
            <div className="relative flex flex-col">
              <div className="aspect-[3/4] w-full relative">
                <InvitationArtwork template={template} />
              </div>

              <div
                className="p-6 text-center border-t"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: `${palette.border}66`,
                  color: template.layoutStyle === 'split-editorial' ? '#FAF5EB' : palette.text,
                }}
              >
                <p className="text-xs tracking-[0.14em] uppercase opacity-80 mb-3">
                  You Are Cordially Invited
                </p>
                <button
                  type="button"
                  onClick={() => setOpened(true)}
                  className="w-full py-3.5 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98] rf-btn-radius"
                  style={{
                    backgroundColor: palette.accent,
                    color: '#1D120F',
                  }}
                >
                  <MailOpen className="w-4 h-4 shrink-0" />
                  <span>Open Full Invitation</span>
                </button>
              </div>
            </div>
          ) : (
            /* Full 12-Section Interactive Digital Wedding Invitation */
            <div className="animate-rf-fade-up">
              {/* Section 1: Cover Banner */}
              <div className="aspect-[4/5] w-full relative border-b" style={{ borderColor: `${palette.border}66` }}>
                <InvitationArtwork template={template} />
              </div>

              {/* Section 2 & 3: Invocation, Bride & Groom Names, Message */}
              <div className="px-7 py-10 text-center border-b" style={{ borderColor: `${palette.border}55` }}>
                <div className="flex justify-center mb-4">
                  <MotifGraphic motif={motif} color={palette.accent} secondary={palette.secondary} className="w-14 h-12" />
                </div>

                <p
                  className={`mb-2 ${isArabic ? 'font-arabic text-2xl' : 'font-display text-lg tracking-[0.06em]'}`}
                  style={{ color: palette.accent }}
                >
                  {preview.openingInvocation}
                </p>
                {preview.openingTranslation && (
                  <p className="text-xs italic opacity-80 mb-6" style={{ color: palette.mutedText }}>
                    {preview.openingTranslation}
                  </p>
                )}

                <p className="text-[11px] uppercase tracking-[0.2em] mb-4" style={{ color: palette.mutedText }}>
                  {category === 'hindu' ? 'Shubh Vivah Ceremony' : 'Blessed Nikah Ceremony'}
                </p>

                <h3 className="font-display text-4xl font-semibold leading-tight">
                  {preview.brideName}
                </h3>
                <p className="font-display italic text-2xl my-1" style={{ color: palette.accent }}>
                  &amp;
                </p>
                <h3 className="font-display text-4xl font-semibold leading-tight">
                  {preview.groomName}
                </h3>

                <div className="w-14 h-px mx-auto my-6" style={{ backgroundColor: palette.accent, opacity: 0.75 }} />

                <p className="text-sm leading-relaxed" style={{ color: palette.text, opacity: 0.9 }}>
                  {preview.invitationMessage}
                </p>
              </div>

              {/* Section 4: Family Introduction */}
              <div
                className="px-7 py-9 text-center border-b"
                style={{
                  backgroundColor: `${palette.surface}28`,
                  borderColor: `${palette.border}55`,
                }}
              >
                <p className="text-[11px] uppercase tracking-[0.18em] mb-5" style={{ color: palette.accent }}>
                  With The Blessings Of Our Families
                </p>

                <div className="space-y-4">
                  <div>
                    <p className="font-display text-xl font-semibold">{preview.brideName}</p>
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: palette.mutedText }}>
                      {preview.brideFamily}
                    </p>
                  </div>
                  <p className="text-xs tracking-[0.2em] uppercase" style={{ color: palette.accent }}>
                    Weds
                  </p>
                  <div>
                    <p className="font-display text-xl font-semibold">{preview.groomName}</p>
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: palette.mutedText }}>
                      {preview.groomFamily}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 5, 6, 7, 8: Date, Time, Venue, Full Address, Google Maps */}
              <div className="px-7 py-9 text-center border-b" style={{ borderColor: `${palette.border}55` }}>
                <p className="text-[11px] uppercase tracking-[0.18em] mb-6" style={{ color: palette.accent }}>
                  When &amp; Where
                </p>

                <div className="space-y-5">
                  <div className="flex flex-col items-center gap-1.5">
                    <Calendar className="w-5 h-5" style={{ color: palette.accent }} />
                    <p className="font-display text-2xl font-semibold">{preview.weddingDate}</p>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <Clock className="w-4 h-4" style={{ color: palette.accent }} />
                    <p className="text-sm font-medium">{preview.weddingTime}</p>
                  </div>

                  <div className="pt-2 flex flex-col items-center gap-1.5">
                    <MapPin className="w-5 h-5" style={{ color: palette.accent }} />
                    <p className="font-display text-2xl font-semibold">{preview.venue}</p>
                    <p className="text-xs leading-relaxed max-w-xs" style={{ color: palette.mutedText }}>
                      {preview.fullAddress}
                    </p>
                  </div>

                  {safeMapsUrl && (
                    <a
                      href={safeMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 mt-2 px-5 py-2.5 text-xs font-medium border transition-opacity hover:opacity-85 rf-btn-radius"
                      style={{
                        borderColor: palette.accent,
                        color: palette.accent,
                      }}
                    >
                      <span>Open Google Maps Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Section 9: Wedding Functions & Schedule */}
              {preview.functions.length > 0 && (
                <div className="px-7 py-9 border-b" style={{ borderColor: `${palette.border}55` }}>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-center mb-6" style={{ color: palette.accent }}>
                    {category === 'hindu' ? 'Wedding Celebrations & Schedule' : 'Nikah & Walima Schedule'}
                  </p>

                  <div className="divide-y" style={{ borderColor: `${palette.border}55` }}>
                    {preview.functions.map((fn, idx) => (
                      <div key={idx} className="py-4 first:pt-0 last:pb-0 text-center">
                        <p className="font-display text-xl font-semibold">{fn.name}</p>
                        <p className="text-xs mt-1 tabular-nums" style={{ color: palette.accent }}>
                          {fn.date} · {fn.time}
                        </p>
                        <p className="text-xs mt-1" style={{ color: palette.mutedText }}>
                          {fn.venue}
                        </p>
                        {fn.dressCode && (
                          <p className="text-[11px] italic mt-1 opacity-80" style={{ color: palette.mutedText }}>
                            Attire: {fn.dressCode}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Section 10 & 11: RSVP & Contact */}
              <div className="px-7 py-9 text-center border-b" style={{ borderColor: `${palette.border}55` }}>
                <p className="text-[11px] uppercase tracking-[0.18em] mb-4" style={{ color: palette.accent }}>
                  RSVP &amp; Contact
                </p>
                <p className="text-sm leading-relaxed mb-4">{preview.rsvpText}</p>
                <div className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: palette.accent }}>
                  <Phone className="w-3.5 h-3.5" />
                  <span>{preview.contactInfo}</span>
                </div>
              </div>

              {/* Section 12: Closing Message */}
              <div className="px-7 py-10 text-center">
                <Heart className="w-5 h-5 mx-auto mb-3" style={{ color: palette.accent }} />
                <p className="font-display italic text-2xl leading-snug">
                  {preview.closingMessage}
                </p>
                <p className="mt-5 text-[11px] tracking-[0.16em] uppercase opacity-70" style={{ color: palette.mutedText }}>
                  Designed by {settings.brandName}
                </p>

                <div className="mt-7 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOrder(template)}
                    className="w-full py-3.5 px-5 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer rf-btn-radius"
                    style={{
                      backgroundColor: palette.accent,
                      color: '#1D120F',
                    }}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Order This Design</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-5 text-xs font-medium inline-flex items-center justify-center gap-2 border rf-btn-radius"
                    style={{
                      borderColor: `${palette.border}AA`,
                      color: palette.text,
                    }}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Ask About This Design on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA inside Preview */}
      <div className="sm:hidden shrink-0 px-4 py-3 border-t border-white/15 bg-[#1B1113]/95 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOrder(template)}
          className="w-full py-3 px-4 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer rf-btn-radius"
          style={{ backgroundColor: '#C59A4B', color: '#1E1113' }}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Order This Design</span>
        </button>
      </div>
    </div>
  );
}
