import { useMemo, useState } from 'react';
import { Eye, Search, ShoppingBag } from 'lucide-react';
import type { CardCategory, ThemeSettings, WeddingTemplate } from '../../shared/types';
import { InvitationArtwork } from './InvitationArtwork';

interface TemplateGalleryProps {
  templates: WeddingTemplate[];
  theme: ThemeSettings;
  activeCategory: 'all' | CardCategory;
  onCategoryChange: (cat: 'all' | CardCategory) => void;
  onViewDemo: (template: WeddingTemplate) => void;
  onOrderTemplate: (template: WeddingTemplate) => void;
}

export function TemplateGallery({
  templates,
  theme,
  activeCategory,
  onCategoryChange,
  onViewDemo,
  onOrderTemplate,
}: TemplateGalleryProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const hinduCount = useMemo(
    () => templates.filter((t) => t.category === 'hindu').length,
    [templates]
  );
  const muslimCount = useMemo(
    () => templates.filter((t) => t.category === 'muslim').length,
    [templates]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (activeCategory !== 'all' && tpl.category !== activeCategory) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.styleTag.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q)
      );
    });
  }, [templates, activeCategory, searchQuery]);

  const gridClass =
    theme.cardLayout === 'spacious-2'
      ? 'grid-cols-1 md:grid-cols-2'
      : theme.cardLayout === 'compact-4'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="gallery"
      className="py-16 sm:py-24 border-b"
      style={{ borderColor: 'var(--rf-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-3xl">
          <p
            className="text-xs tracking-[0.18em] uppercase font-medium mb-3"
            style={{ color: 'var(--rf-accent)' }}
          >
            Curated Collection
          </p>
          <h2
            className="font-display font-semibold text-balance leading-[1.1]"
            style={{
              color: 'var(--rf-primary)',
              fontSize: 'clamp(2rem, 3.6vw, 3rem)',
            }}
          >
            Wedding Invitation Gallery
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
            Each invitation is crafted with its own composition, cultural motifs, and interactive full-screen mobile preview. Select any design to explore the complete experience.
          </p>
        </div>

        {/* Filter Bar & Search */}
        <div
          className="mt-10 pb-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ borderColor: 'var(--rf-border)' }}
        >
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Invitation Categories">
            {[
              { id: 'all' as const, label: `All Designs (${templates.length})` },
              { id: 'hindu' as const, label: `Hindu Cards (${hinduCount})` },
              { id: 'muslim' as const, label: `Muslim Cards (${muslimCount})` },
            ].map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(tab.id)}
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer rf-btn-radius border"
                  style={{
                    backgroundColor: active ? 'var(--rf-primary)' : 'var(--rf-surface)',
                    color: active ? '#FAF6EE' : 'var(--rf-text)',
                    borderColor: active ? 'var(--rf-primary)' : 'var(--rf-border)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--rf-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search royal, floral, emerald..."
              aria-label="Search wedding invitation designs"
              className="w-full pl-10 pr-4 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
              style={{
                backgroundColor: 'var(--rf-surface)',
                borderColor: 'var(--rf-border)',
                color: 'var(--rf-text)',
              }}
            />
          </div>
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-2xl" style={{ color: 'var(--rf-primary)' }}>
              No matching designs found
            </p>
            <p className="text-sm mt-2" style={{ color: 'var(--rf-muted)' }}>
              Try clearing your search query or switching categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('all');
              }}
              className="mt-5 px-5 py-2.5 text-xs font-medium border cursor-pointer rf-btn-radius"
              style={{ borderColor: 'var(--rf-border)', color: 'var(--rf-primary)' }}
            >
              Show All Designs
            </button>
          </div>
        ) : (
          <div className={`mt-10 grid ${gridClass} gap-7 sm:gap-8`}>
            {filtered.map((template) => (
              <article
                key={template.id}
                className="group flex flex-col border transition-transform duration-200 hover:-translate-y-1 luxury-card-shadow overflow-hidden"
                style={{
                  backgroundColor: 'var(--rf-surface)',
                  borderColor: 'var(--rf-border)',
                  borderRadius: '4px',
                }}
              >
                {/* 3:4 Portrait Invitation Preview */}
                <button
                  type="button"
                  onClick={() => onViewDemo(template)}
                  className="relative aspect-[3/4] w-full overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset"
                  aria-label={`View interactive demo of ${template.name}`}
                >
                  <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.025]">
                    <InvitationArtwork template={template} compact />
                  </div>
                </button>

                {/* Clean Card Metadata & Actions (Zero-Pill Discipline) */}
                <div className="p-5 flex flex-col flex-1">
                  <div
                    className="flex items-center gap-2 text-xs mb-2"
                    style={{ color: 'var(--rf-muted)' }}
                  >
                    <span className="font-medium tabular-nums">
                      {String(template.orderIndex).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {template.category === 'hindu' ? 'Hindu Wedding' : 'Muslim Nikah'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{template.styleTag}</span>
                  </div>

                  <h3
                    className="font-display text-xl font-semibold leading-snug"
                    style={{ color: 'var(--rf-primary)' }}
                  >
                    {template.name}
                  </h3>

                  <p
                    className="mt-1.5 text-xs leading-relaxed line-clamp-2"
                    style={{ color: 'var(--rf-muted)' }}
                  >
                    {template.description}
                  </p>

                  <div className="mt-auto pt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onViewDemo(template)}
                      className="flex-1 py-2.5 px-3 text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap border transition-colors hover:bg-black/[0.03] cursor-pointer rf-btn-radius"
                      style={{
                        borderColor: 'var(--rf-border)',
                        color: 'var(--rf-text)',
                      }}
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>View Demo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOrderTemplate(template)}
                      className="flex-1 py-2.5 px-3 text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer rf-btn-radius"
                      style={{
                        backgroundColor: 'var(--rf-primary)',
                        color: '#FAF6EE',
                      }}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>Order Now</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
