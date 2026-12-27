import { useState, type FormEvent } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  CardCategory,
  MediaAsset,
  TemplateLayoutStyle,
  TemplateMotif,
  WeddingFunctionItem,
  WeddingTemplate,
} from '../../../shared/types';
import { InvitationArtwork } from '../InvitationArtwork';

const LAYOUT_STYLES: TemplateLayoutStyle[] = [
  'framed-crest',
  'arch-majestic',
  'split-editorial',
  'minimal-border',
  'diamond-center',
  'botanical-corners',
  'palace-pillars',
  'dome-silhouette',
  'celestial-night',
  'scallop-frame',
  'lattice-overlay',
  'calligraphy-band',
  'mandap-canopy',
  'marble-inlay',
  'asymmetric-modern',
];

const HINDU_MOTIFS: TemplateMotif[] = [
  'royal-crest',
  'ganesh',
  'jharokha',
  'peacock',
  'temple',
  'lotus',
  'marigold',
  'mandap',
  'sunburst',
  'floral-garland',
];

const MUSLIM_MOTIFS: TemplateMotif[] = [
  'geometric-star',
  'islamic-arch',
  'crescent',
  'mosque',
  'mughal-dome',
  'calligraphy',
  'lantern',
  'olive-floral',
  'emerald-peacock',
  'arabesque',
];

interface TemplateEditorModalProps {
  initial: WeddingTemplate | null;
  media: MediaAsset[];
  onUploadFile: (file: File) => Promise<MediaAsset | null>;
  onSave: (payload: Partial<WeddingTemplate>, existingId?: string) => Promise<void>;
  onClose: () => void;
}

export function TemplateEditorModal({
  initial,
  media,
  onUploadFile,
  onSave,
  onClose,
}: TemplateEditorModalProps) {
  const [name, setName] = useState(initial?.name || '');
  const [category, setCategory] = useState<CardCategory>(initial?.category || 'hindu');
  const [styleTag, setStyleTag] = useState(initial?.styleTag || 'Royal Heritage');
  const [description, setDescription] = useState(initial?.description || '');
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [coverImage, setCoverImage] = useState(initial?.coverImage || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initial?.galleryImages || []);
  const [layoutStyle, setLayoutStyle] = useState<TemplateLayoutStyle>(initial?.layoutStyle || 'framed-crest');
  const [motif, setMotif] = useState<TemplateMotif>(initial?.motif || (initial?.category === 'muslim' ? 'islamic-arch' : 'ganesh'));
  const [typographyVariant, setTypographyVariant] = useState<WeddingTemplate['typographyVariant']>(
    initial?.typographyVariant || 'classic-serif'
  );
  const [palette, setPalette] = useState(
    initial?.palette || {
      bg: '#4E0E18',
      surface: '#611320',
      accent: '#DFB66A',
      secondary: '#8C2332',
      text: '#FBF4E7',
      mutedText: '#E2C9A8',
      border: '#C69745',
    }
  );
  const [preview, setPreview] = useState(
    initial?.preview || {
      openingInvocation: '|| श्री गणेशाय नमः ||',
      openingTranslation: 'With divine blessings',
      brideName: 'Bride Name',
      groomName: 'Groom Name',
      invitationMessage: 'With joy and gratitude, we cordially invite you to celebrate our wedding.',
      brideFamily: 'Daughter of...',
      groomFamily: 'Son of...',
      weddingDate: 'Sunday, 21 February 2027',
      weddingTime: '11:00 AM',
      venue: 'Royal Heritage Palace',
      fullAddress: 'City, State',
      mapsUrl: '',
      functions: [
        { name: 'Wedding Ceremony', date: '21 February 2027', time: '11:00 AM', venue: 'Main Pavilion', dressCode: 'Traditional' },
      ] as WeddingFunctionItem[],
      rsvpText: 'Kindly RSVP with our family.',
      contactInfo: 'Family Host',
      closingMessage: 'Your presence and blessings mean everything.',
    }
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const previewDraft: WeddingTemplate = {
    id: initial?.id || 'draft-preview',
    orderIndex: initial?.orderIndex || 99,
    name: name || 'Untitled Design',
    category,
    styleTag,
    description,
    featured,
    coverImage: coverImage || undefined,
    galleryImages,
    palette,
    layoutStyle,
    motif,
    typographyVariant,
    preview,
  };

  const handleCategorySwitch = (nextCat: CardCategory) => {
    setCategory(nextCat);
    if (nextCat === 'muslim') {
      if (!MUSLIM_MOTIFS.includes(motif)) setMotif('islamic-arch');
      if (!initial) {
        setPalette({
          bg: '#0C3529',
          surface: '#114536',
          accent: '#E0BC70',
          secondary: '#1B5E49',
          text: '#FAF6EC',
          mutedText: '#C5D8CD',
          border: '#B99446',
        });
        setPreview((p) => ({
          ...p,
          openingInvocation: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
          openingTranslation: 'In the name of Allah, the Most Gracious, the Most Merciful',
        }));
      }
    } else {
      if (!HINDU_MOTIFS.includes(motif)) setMotif('ganesh');
      if (!initial) {
        setPalette({
          bg: '#4E0E18',
          surface: '#611320',
          accent: '#DFB66A',
          secondary: '#8C2332',
          text: '#FBF4E7',
          mutedText: '#E2C9A8',
          border: '#C69745',
        });
        setPreview((p) => ({
          ...p,
          openingInvocation: '|| श्री गणेशाय नमः ||',
          openingTranslation: 'With the divine blessings of Lord Ganesha',
        }));
      }
    }
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    const asset = await onUploadFile(file);
    setUploading(false);
    if (asset) {
      setCoverImage(asset.url);
      if (!galleryImages.includes(asset.url)) {
        setGalleryImages((prev) => [...prev, asset.url]);
      }
    }
  };

  const handleGalleryUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    const asset = await onUploadFile(file);
    setUploading(false);
    if (asset) {
      setGalleryImages((prev) => [...prev, asset.url]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave(
        {
          name,
          category,
          styleTag,
          description,
          featured,
          coverImage: coverImage || undefined,
          galleryImages,
          layoutStyle,
          motif,
          typographyVariant,
          palette,
          preview,
        },
        initial?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const motifOptions = category === 'muslim' ? MUSLIM_MOTIFS : HINDU_MOTIFS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={initial ? `Edit ${initial.name}` : 'Create wedding invitation template'}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] flex flex-col border overflow-hidden luxury-shadow"
        style={{
          backgroundColor: 'var(--rf-bg)',
          borderColor: 'var(--rf-border)',
          borderRadius: '4px',
        }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: 'var(--rf-surface)', borderColor: 'var(--rf-border)' }}
        >
          <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--rf-primary)' }}>
            {initial ? `Edit Template: ${initial.name}` : 'Add New Wedding Card Template'}
          </h3>
          <button type="button" onClick={onClose} className="p-2 hover:bg-black/5 rounded-full cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Form fields */}
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Template Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => handleCategorySwitch(e.target.value as CardCategory)}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                >
                  <option value="hindu">Hindu Wedding Cards</option>
                  <option value="muslim">Muslim Nikah Cards</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Style Tag</label>
                <input
                  value={styleTag}
                  onChange={(e) => setStyleTag(e.target.value)}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Layout Style</label>
                <select
                  value={layoutStyle}
                  onChange={(e) => setLayoutStyle(e.target.value as TemplateLayoutStyle)}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                >
                  {LAYOUT_STYLES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Cultural Motif</label>
                <select
                  value={motif}
                  onChange={(e) => setMotif(e.target.value as TemplateMotif)}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                >
                  {motifOptions.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-medium mb-1">Typography Variant</label>
                <select
                  value={typographyVariant}
                  onChange={(e) => setTypographyVariant(e.target.value as WeddingTemplate['typographyVariant'])}
                  className="w-full px-3 py-2 text-sm border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                >
                  <option value="classic-serif">Classic Serif</option>
                  <option value="editorial-italic">Editorial Italic</option>
                  <option value="imperial-caps">Imperial Small Caps</option>
                  <option value="refined-modern">Refined Modern</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm mt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Mark as Featured Template</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border rf-btn-radius"
                style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
              />
            </div>

            {/* Palette Colors */}
            <div className="pt-2 border-t" style={{ borderColor: 'var(--rf-border)' }}>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--rf-accent)' }}>
                Card Color Palette
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {(['bg', 'surface', 'accent', 'secondary', 'text', 'border'] as const).map((k) => (
                  <label key={k} className="text-[11px] flex flex-col gap-1">
                    <span className="capitalize">{k}</span>
                    <input
                      type="color"
                      value={palette[k]}
                      onChange={(e) => setPalette((p) => ({ ...p, [k]: e.target.value }))}
                      className="w-full h-9 border cursor-pointer"
                      style={{ borderColor: 'var(--rf-border)' }}
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Cover & Multiple Gallery Images */}
            <div className="pt-2 border-t" style={{ borderColor: 'var(--rf-border)' }}>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--rf-accent)' }}>
                Card Cover &amp; Gallery Images
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Optional cover image URL (leave blank for bespoke vector art)"
                  className="flex-1 px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <label className="px-3 py-2 text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer rf-btn-radius whitespace-nowrap" style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Cover'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleCoverUpload(e.target.files?.[0])} />
                </label>
              </div>
              {media.length > 0 && (
                <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
                  {media.slice(0, 8).map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setCoverImage(m.url)}
                      className="h-12 w-12 shrink-0 border overflow-hidden cursor-pointer"
                      style={{ borderColor: coverImage === m.url ? 'var(--rf-primary)' : 'var(--rf-border)' }}
                      title={`Use ${m.originalName}`}
                    >
                      <img src={m.url} alt={m.originalName} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--rf-muted)' }}>
                  Additional gallery images ({galleryImages.length})
                </span>
                <label className="text-xs font-medium inline-flex items-center gap-1 cursor-pointer" style={{ color: 'var(--rf-primary)' }}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Gallery Image</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleGalleryUpload(e.target.files?.[0])} />
                </label>
              </div>
              {galleryImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {galleryImages.map((imgUrl, idx) => (
                    <div key={idx} className="relative h-14 w-14 border overflow-hidden" style={{ borderColor: 'var(--rf-border)' }}>
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setGalleryImages((g) => g.filter((_, i) => i !== idx))}
                        className="absolute top-0 right-0 bg-black/70 text-white p-0.5 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Preview Content */}
            <div className="pt-2 border-t space-y-3" style={{ borderColor: 'var(--rf-border)' }}>
              <p className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--rf-accent)' }}>
                Interactive Invitation Preview Content
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={preview.openingInvocation}
                  onChange={(e) => setPreview((p) => ({ ...p, openingInvocation: e.target.value }))}
                  placeholder="Opening Invocation"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.openingTranslation || ''}
                  onChange={(e) => setPreview((p) => ({ ...p, openingTranslation: e.target.value }))}
                  placeholder="Subtitle / Translation"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.brideName}
                  onChange={(e) => setPreview((p) => ({ ...p, brideName: e.target.value }))}
                  placeholder="Sample Bride Name"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.groomName}
                  onChange={(e) => setPreview((p) => ({ ...p, groomName: e.target.value }))}
                  placeholder="Sample Groom Name"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.weddingDate}
                  onChange={(e) => setPreview((p) => ({ ...p, weddingDate: e.target.value }))}
                  placeholder="Sample Wedding Date"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.weddingTime}
                  onChange={(e) => setPreview((p) => ({ ...p, weddingTime: e.target.value }))}
                  placeholder="Sample Wedding Time"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.venue}
                  onChange={(e) => setPreview((p) => ({ ...p, venue: e.target.value }))}
                  placeholder="Sample Venue"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
                <input
                  value={preview.mapsUrl}
                  onChange={(e) => setPreview((p) => ({ ...p, mapsUrl: e.target.value }))}
                  placeholder="Google Maps Link"
                  className="px-3 py-2 text-xs border rf-btn-radius"
                  style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
                />
              </div>

              <textarea
                rows={2}
                value={preview.invitationMessage}
                onChange={(e) => setPreview((p) => ({ ...p, invitationMessage: e.target.value }))}
                placeholder="Invitation Message"
                className="w-full px-3 py-2 text-xs border rf-btn-radius"
                style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
              />
              <textarea
                rows={2}
                value={preview.closingMessage}
                onChange={(e) => setPreview((p) => ({ ...p, closingMessage: e.target.value }))}
                placeholder="Closing Message"
                className="w-full px-3 py-2 text-xs border rf-btn-radius"
                style={{ borderColor: 'var(--rf-border)', backgroundColor: 'var(--rf-surface)' }}
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t" style={{ borderColor: 'var(--rf-border)' }}>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-medium border cursor-pointer rf-btn-radius"
                style={{ borderColor: 'var(--rf-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 text-xs font-medium cursor-pointer rf-btn-radius disabled:opacity-60"
                style={{ backgroundColor: 'var(--rf-primary)', color: '#FAF6EE' }}
              >
                {saving ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </div>

          {/* Right: Live Card Artwork Preview */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <p className="text-xs font-medium uppercase tracking-[0.14em] mb-3" style={{ color: 'var(--rf-muted)' }}>
              Live Card Preview
            </p>
            <div className="w-full max-w-[280px] aspect-[3/4] border luxury-card-shadow overflow-hidden" style={{ borderColor: 'var(--rf-border)' }}>
              <InvitationArtwork template={previewDraft} compact />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
