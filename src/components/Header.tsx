import { useEffect, useRef, useState } from 'react';
import { MessageCircle, MoreVertical, X } from 'lucide-react';
import type { SiteSettings } from '../../shared/types';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  settings: SiteSettings;
  onNavigate: (target: string, filterCategory?: 'all' | 'hindu' | 'muslim') => void;
}

export function Header({ settings, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappGreeting || `Hello ${settings.brandName}, I would like to enquire about a wedding invitation.`
  );

  const handleItem = (target: string, category?: 'all' | 'hindu' | 'muslim') => {
    setMenuOpen(false);
    onNavigate(target, category);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--rf-bg) 92%, transparent)',
        borderColor: 'var(--rf-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: RED FLY Logo + Direct WhatsApp link */}
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <button
            type="button"
            onClick={() => handleItem('home')}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 shrink-0 cursor-pointer"
            style={{ ['--tw-ring-color' as string]: 'var(--rf-accent)' }}
            aria-label={`${settings.brandName} Home`}
          >
            <BrandMark brandName={settings.brandName} logoUrl={settings.logoUrl} size="sm" />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 py-2 px-1"
            style={{ color: 'var(--rf-emerald)' }}
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>

        {/* Right: Three-dot luxury menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="h-11 w-11 inline-flex items-center justify-center transition-colors cursor-pointer rf-btn-radius focus:outline-none focus-visible:ring-2"
            style={{
              color: 'var(--rf-primary)',
              backgroundColor: menuOpen ? 'color-mix(in srgb, var(--rf-accent) 14%, transparent)' : 'transparent',
            }}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <MoreVertical className="w-5 h-5" />}
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-72 py-3 border luxury-shadow animate-rf-fade"
              style={{
                backgroundColor: 'var(--rf-surface)',
                borderColor: 'var(--rf-border)',
                borderRadius: '4px',
              }}
            >
              <div
                className="px-5 pb-2.5 mb-2 border-b flex items-center justify-between"
                style={{ borderColor: 'var(--rf-border)' }}
              >
                <span className="font-display text-sm tracking-[0.14em] uppercase" style={{ color: 'var(--rf-primary)' }}>
                  Navigation
                </span>
                <span className="text-[11px]" style={{ color: 'var(--rf-muted)' }}>
                  {settings.brandName}
                </span>
              </div>

              <div className="flex flex-col">
                {[
                  { label: 'Home', target: 'home' },
                  { label: 'About RED FLY', target: 'about' },
                  { label: 'Our Services', target: 'services' },
                  { label: 'Wedding Invitation Gallery', target: 'gallery', category: 'all' as const },
                  { label: 'Hindu Wedding Cards', target: 'gallery', category: 'hindu' as const },
                  { label: 'Muslim Wedding Cards', target: 'gallery', category: 'muslim' as const },
                  { label: 'How It Works', target: 'how-it-works' },
                  { label: 'Contact Us', target: 'contact' },
                ].map((item) => (
                  <button
                    key={item.label}
                    role="menuitem"
                    type="button"
                    onClick={() => handleItem(item.target, item.category)}
                    className="w-full text-left px-5 py-2.5 text-sm transition-colors cursor-pointer hover:bg-black/[0.03]"
                    style={{ color: 'var(--rf-text)' }}
                  >
                    {item.label}
                  </button>
                ))}

                <div className="my-2 mx-5 h-px" style={{ backgroundColor: 'var(--rf-border)' }} />

                <a
                  role="menuitem"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="mx-4 mt-1 px-4 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 rf-btn-radius"
                  style={{
                    backgroundColor: 'var(--rf-emerald)',
                    color: '#FAF6EE',
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
