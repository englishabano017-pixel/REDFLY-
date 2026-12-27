import { useEffect, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, MessageCircle, X } from 'lucide-react';
import type { SiteSettings, WeddingTemplate } from '../../shared/types';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface OrderModalProps {
  isOpen: boolean;
  templates: WeddingTemplate[];
  selectedTemplate: WeddingTemplate | null;
  settings: SiteSettings;
  onClose: () => void;
}

interface OrderSuccessState {
  orderCode: string;
  whatsappUrl: string;
  message: string;
  whatsappConfigured: boolean;
}

export function OrderModal({
  isOpen,
  templates,
  selectedTemplate,
  settings,
  onClose,
}: OrderModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [weddingTime, setWeddingTime] = useState('');
  const [venue, setVenue] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [brideFamily, setBrideFamily] = useState('');
  const [groomFamily, setGroomFamily] = useState('');
  const [weddingFunctions, setWeddingFunctions] = useState('');
  const [specialMessage, setSpecialMessage] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<OrderSuccessState | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccess(null);
    setCopied(false);
    setTemplateId(selectedTemplate?.id || templates[0]?.id || '');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onEsc);
    };
  }, [isOpen, selectedTemplate, templates, onClose]);

  if (!isOpen) return null;

  const currentTpl = templates.find((t) => t.id === templateId) || selectedTemplate || templates[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !customerWhatsapp.trim() || !brideName.trim() || !groomName.trim() || !weddingDate.trim() || !venue.trim()) {
      setError('Please complete all required fields marked with * before placing your order.');
      return;
    }

    if (customerWhatsapp.replace(/[^\d]/g, '').length < 7) {
      setError('Please enter a valid WhatsApp phone number including country code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerWhatsapp,
          templateId: currentTpl?.id || 'custom',
          templateName: currentTpl?.name || 'Custom Design',
          templateCategory: currentTpl?.category || 'hindu',
          brideName,
          groomName,
          weddingDate,
          weddingTime,
          venue,
          fullAddress,
          mapsUrl,
          brideFamily,
          groomFamily,
          weddingFunctions,
          specialMessage,
          additionalRequirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to submit order. Please try again.');
        setSubmitting(false);
        return;
      }

      setSuccess({
        orderCode: data.order.orderCode,
        whatsappUrl: data.whatsappUrl,
        message: data.message,
        whatsappConfigured: Boolean(data.whatsappConfigured),
      });
    } catch {
      setError('Network error while saving your order. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!success) return;
    try {
      await navigator.clipboard.writeText(success.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const directSupportUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}, I have a question about ordering "${currentTpl?.name || 'a digital wedding invitation'}".`
  );

  const inputStyle = {
    backgroundColor: 'var(--rf-surface)',
    borderColor: 'var(--rf-border)',
    color: 'var(--rf-text)',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#180E10]/75 backdrop-blur-sm p-3 sm:p-6 animate-rf-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Order your personalized wedding invitation"
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] flex flex-col border luxury-shadow overflow-hidden"
        style={{
          backgroundColor: 'var(--rf-bg)',
          borderColor: 'var(--rf-border)',
          borderRadius: '4px',
        }}
      >
        {/* Header */}
        <div
          className="shrink-0 px-6 py-4 border-b flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--rf-surface)',
            borderColor: 'var(--rf-border)',
          }}
        >
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight" style={{ color: 'var(--rf-primary)' }}>
              {success ? 'Order Saved — Ready for WhatsApp' : 'Create Your Invitation Order'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--rf-muted)' }}>
              {success
                ? `Reference ${success.orderCode} · Complete your order directly on WhatsApp`
                : 'Fill in your wedding details and send a formatted order directly to WhatsApp.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order form"
            className="h-10 w-10 inline-flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer shrink-0"
            style={{ color: 'var(--rf-text)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {success ? (
            <div className="text-center py-4 space-y-5">
              <div className="flex justify-center">
                <CheckCircle2 className="w-12 h-12" style={{ color: 'var(--rf-emerald)' }} />
              </div>

              <div>
                <h3 className="font-display text-3xl font-semibold" style={{ color: 'var(--rf-primary)' }}>
                  Thank You!
                </h3>
                <p className="text-sm mt-2 max-w-md mx-auto leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
                  Your invitation details have been saved under reference{' '}
                  <strong style={{ color: 'var(--rf-text)' }}>{success.orderCode}</strong>.
                  Tap below to open WhatsApp with your formatted order ready to send.
                </p>
              </div>

              {!success.whatsappConfigured && (
                <div
                  className="text-xs p-3.5 border text-left max-w-md mx-auto"
                  style={{
                    backgroundColor: 'var(--rf-surface)',
                    borderColor: 'var(--rf-accent)',
                    color: 'var(--rf-text)',
                  }}
                >
                  Note: The business WhatsApp number has not been configured yet in the Admin Panel, so WhatsApp will prompt you to choose a recipient. You can also copy the formatted order below.
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={success.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-7 py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 rf-btn-radius"
                  style={{ backgroundColor: 'var(--rf-emerald)', color: '#FAF6EE' }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Open WhatsApp to Complete Order</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full sm:w-auto px-5 py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2 border cursor-pointer rf-btn-radius"
                  style={{
                    borderColor: 'var(--rf-border)',
                    backgroundColor: 'var(--rf-surface)',
                    color: 'var(--rf-text)',
                  }}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy Order Text'}</span>
                </button>
              </div>

              <div
                className="mt-6 p-4 border text-left text-xs whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto font-body"
                style={{
                  backgroundColor: 'var(--rf-surface)',
                  borderColor: 'var(--rf-border)',
                  color: 'var(--rf-muted)',
                }}
              >
                {success.message}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="p-3.5 border text-sm"
                  style={{
                    backgroundColor: '#FDF2F2',
                    borderColor: '#C97B7B',
                    color: '#7A1C1C',
                  }}
                >
                  {error}
                </div>
              )}

              {/* Selected Design */}
              <div>
                <label htmlFor="ord-design" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--rf-text)' }}>
                  Selected Wedding Design *
                </label>
                <select
                  id="ord-design"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                  style={inputStyle}
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {String(tpl.orderIndex).padStart(2, '0')}. {tpl.name} ({tpl.category === 'hindu' ? 'Hindu' : 'Muslim'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-cust-name" className="block text-xs font-medium mb-1.5">
                    Customer Full Name *
                  </label>
                  <input
                    id="ord-cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-cust-wa" className="block text-xs font-medium mb-1.5">
                    WhatsApp Number (with country code) *
                  </label>
                  <input
                    id="ord-cust-wa"
                    type="tel"
                    required
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    placeholder="e.g. +91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Couple Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-bride" className="block text-xs font-medium mb-1.5">
                    Bride Name *
                  </label>
                  <input
                    id="ord-bride"
                    type="text"
                    required
                    value={brideName}
                    onChange={(e) => setBrideName(e.target.value)}
                    placeholder="Bride full name"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-groom" className="block text-xs font-medium mb-1.5">
                    Groom Name *
                  </label>
                  <input
                    id="ord-groom"
                    type="text"
                    required
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                    placeholder="Groom full name"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-date" className="block text-xs font-medium mb-1.5">
                    Wedding Date *
                  </label>
                  <input
                    id="ord-date"
                    type="text"
                    required
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    placeholder="e.g. 21 February 2027"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-time" className="block text-xs font-medium mb-1.5">
                    Wedding Time
                  </label>
                  <input
                    id="ord-time"
                    type="text"
                    value={weddingTime}
                    onChange={(e) => setWeddingTime(e.target.value)}
                    placeholder="e.g. 11:00 AM Muhurat / Nikah"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Venue & Address */}
              <div>
                <label htmlFor="ord-venue" className="block text-xs font-medium mb-1.5">
                  Wedding Venue *
                </label>
                <input
                  id="ord-venue"
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Hall, palace, or garden name"
                  className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-addr" className="block text-xs font-medium mb-1.5">
                    Full Address
                  </label>
                  <input
                    id="ord-addr"
                    type="text"
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Street, city, state, postal code"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-maps" className="block text-xs font-medium mb-1.5">
                    Google Maps Link
                  </label>
                  <input
                    id="ord-maps"
                    type="url"
                    value={mapsUrl}
                    onChange={(e) => setMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Families */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-bfam" className="block text-xs font-medium mb-1.5">
                    Bride&apos;s Family Details
                  </label>
                  <textarea
                    id="ord-bfam"
                    rows={2}
                    value={brideFamily}
                    onChange={(e) => setBrideFamily(e.target.value)}
                    placeholder="Parents & grandparents names"
                    className="w-full px-3.5 py-2 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-gfam" className="block text-xs font-medium mb-1.5">
                    Groom&apos;s Family Details
                  </label>
                  <textarea
                    id="ord-gfam"
                    rows={2}
                    value={groomFamily}
                    onChange={(e) => setGroomFamily(e.target.value)}
                    placeholder="Parents & grandparents names"
                    className="w-full px-3.5 py-2 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Functions */}
              <div>
                <label htmlFor="ord-functions" className="block text-xs font-medium mb-1.5">
                  Wedding Functions &amp; Schedule
                </label>
                <textarea
                  id="ord-functions"
                  rows={2}
                  value={weddingFunctions}
                  onChange={(e) => setWeddingFunctions(e.target.value)}
                  placeholder={
                    currentTpl?.category === 'muslim'
                      ? 'e.g. Nikah, Rukhsati, Walima dates & timings'
                      : 'e.g. Haldi, Mehndi, Sangeet, Wedding, Reception dates & timings'
                  }
                  className="w-full px-3.5 py-2 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                  style={inputStyle}
                />
              </div>

              {/* Special Message & Additional */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-msg" className="block text-xs font-medium mb-1.5">
                    Special Message / Verse
                  </label>
                  <textarea
                    id="ord-msg"
                    rows={2}
                    value={specialMessage}
                    onChange={(e) => setSpecialMessage(e.target.value)}
                    placeholder="Optional personal note or family blessing"
                    className="w-full px-3.5 py-2 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="ord-extra" className="block text-xs font-medium mb-1.5">
                    Additional Requirements
                  </label>
                  <textarea
                    id="ord-extra"
                    rows={2}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Color tweaks, extra languages, video invite, etc."
                    className="w-full px-3.5 py-2 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="pt-3 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer rf-btn-radius"
                  style={{
                    backgroundColor: 'var(--rf-emerald)',
                    color: '#FAF6EE',
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{submitting ? 'Preparing Your Order...' : 'ORDER NOW ON WHATSAPP'}</span>
                </button>

                <a
                  href={directSupportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-xs py-1.5 hover:underline"
                  style={{ color: 'var(--rf-muted)' }}
                >
                  Prefer to chat directly first? Message us on WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
