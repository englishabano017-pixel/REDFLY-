import { Facebook, Instagram, Lock, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../../shared/types';
import { buildWhatsAppUrl, getSafeExternalUrl } from '../utils/whatsapp';
import { BrandMark } from './BrandMark';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (target: string, filterCategory?: 'all' | 'hindu' | 'muslim') => void;
  onOpenAdmin: () => void;
}

export function Footer({ settings, onNavigate, onOpenAdmin }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappGreeting || `Hello ${settings.brandName}, I would love to enquire about a wedding invitation.`
  );
  const safeIg = getSafeExternalUrl(settings.instagramUrl);
  const safeFb = getSafeExternalUrl(settings.facebookUrl);

  return (
    <footer
      className="w-full"
      style={{
        backgroundColor: '#230C11',
        color: '#F4ECDF',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <BrandMark brandName={settings.brandName} logoUrl={settings.logoUrl} variant="light" size="md" />
            <p className="mt-3 font-display italic text-lg text-[#E4C684]">
              {settings.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#CFC2B2] max-w-sm">
              {settings.footerDescription}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-medium inline-flex items-center gap-2 transition-opacity hover:opacity-90 rf-btn-radius"
                style={{ backgroundColor: '#134A3B', color: '#FAF6EE' }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>

              {safeIg && (
                <a
                  href={safeIg}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="h-9 w-9 inline-flex items-center justify-center border border-white/20 text-[#F4ECDF] hover:border-[#E4C684] transition-colors rf-btn-radius"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {safeFb && (
                <a
                  href={safeFb}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="h-9 w-9 inline-flex items-center justify-center border border-white/20 text-[#F4ECDF] hover:border-[#E4C684] transition-colors rf-btn-radius"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-medium text-[#E4C684] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CFC2B2]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-white transition-colors cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About {settings.brandName}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">
                  Wedding Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('how-it-works')} className="hover:text-white transition-colors cursor-pointer">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Wedding Designs */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-medium text-[#E4C684] mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CFC2B2]">
              <li>
                <button type="button" onClick={() => onNavigate('gallery', 'all')} className="hover:text-white transition-colors cursor-pointer">
                  All Wedding Invitations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('gallery', 'hindu')} className="hover:text-white transition-colors cursor-pointer">
                  Hindu Wedding Designs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('gallery', 'muslim')} className="hover:text-white transition-colors cursor-pointer">
                  Muslim Wedding Designs
                </button>
              </li>
            </ul>
          </div>

          {/* Brand Promise */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-medium text-[#E4C684] mb-4">
              Studio Note
            </h3>
            <p className="font-display italic text-xl leading-snug text-[#F4ECDF]">
              {settings.finalBrandMessage}
            </p>
            <p className="mt-3 text-xs text-[#BDAFA0]">
              {settings.contactLocation}
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Discreet Admin Panel Link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B6A797]">
          <p>{settings.copyrightText}</p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-[#9F8F80] hover:text-[#E4C684] transition-colors cursor-pointer py-1"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Panel</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
