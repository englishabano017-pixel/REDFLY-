import { MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../../shared/types';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface FloatingWhatsAppProps {
  settings: SiteSettings;
}

export function FloatingWhatsApp({ settings }: FloatingWhatsAppProps) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappGreeting || `Hello ${settings.brandName}, I would like to enquire about a wedding invitation.`
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with RED FLY on WhatsApp"
      className="fixed bottom-5 right-5 z-30 h-12 w-12 rounded-full inline-flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      style={{
        backgroundColor: '#134A3B',
        color: '#FAF6EE',
        border: '1px solid #C69C4E',
      }}
    >
      <MessageCircle className="w-5 h-5" />
    </a>
  );
}
