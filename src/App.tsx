import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type {
  CardCategory,
  PublicPayload,
  SiteSettings,
  ThemeSettings,
  WeddingTemplate,
} from '../shared/types';
import { applyThemeToDocument } from './utils/themePresets';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TemplateGallery } from './components/TemplateGallery';
import { ServicesSection } from './components/ServicesSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { InteractiveInvitationModal } from './components/InteractiveInvitationModal';
import { OrderModal } from './components/OrderModal';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

export default function App() {
  const [payload, setPayload] = useState<PublicPayload | null>(null);
  const [loadError, setLoadError] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | CardCategory>('all');

  const [demoTemplate, setDemoTemplate] = useState<WeddingTemplate | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderTemplate, setOrderTemplate] = useState<WeddingTemplate | null>(null);

  // Admin auth token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Optional live draft preview before publishing
  const [previewDraft, setPreviewDraft] = useState<{
    settings: SiteSettings;
    theme: ThemeSettings;
  } | null>(null);

  const fetchPublic = useCallback(async () => {
    try {
      const res = await fetch('/api/public');
      if (!res.ok) throw new Error('Failed to load site data');
      const data = (await res.json()) as PublicPayload;
      setPayload(data);
      setLoadError('');
      if (!previewDraft) {
        applyThemeToDocument(data.theme);
      }
      document.title = `${data.settings.brandName} – Luxury Digital Wedding Invitations`;
    } catch {
      setLoadError('Unable to load RED FLY collection right now. Please refresh the page.');
    }
  }, [previewDraft]);

  useEffect(() => {
    fetchPublic();
  }, []);

  useEffect(() => {
    if (previewDraft) {
      applyThemeToDocument(previewDraft.theme);
    } else if (payload) {
      applyThemeToDocument(payload.theme);
    }
  }, [previewDraft, payload]);

  const handleNavigate = (target: string, filterCategory?: 'all' | 'hindu' | 'muslim') => {
    if (filterCategory) {
      setActiveCategory(filterCategory);
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleOpenOrder = (template?: WeddingTemplate) => {
    setDemoTemplate(null);
    setOrderTemplate(template || payload?.templates[0] || null);
    setOrderModalOpen(true);
  };

  const handleOpenAdmin = () => {
    if (adminToken) {
      setShowAdminPanel(true);
    } else {
      setShowAdminLogin(true);
    }
  };

  const handleAdminAuthenticated = (token: string) => {
    setAdminToken(token);
    setShowAdminLogin(false);
    setShowAdminPanel(true);
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken('');
    setShowAdminPanel(false);
    setPreviewDraft(null);
    fetchPublic();
  };

  // Full Admin Dashboard view when signed in
  if (showAdminPanel && adminToken) {
    return (
      <AdminDashboard
        token={adminToken}
        onExitPreview={(draftSettings, draftTheme) => {
          setPreviewDraft({ settings: draftSettings, theme: draftTheme });
          setShowAdminPanel(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPublished={() => {
          setPreviewDraft(null);
          fetchPublic();
        }}
        onLogout={handleAdminLogout}
      />
    );
  }

  // Loading state
  if (!payload && !loadError) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--rf-bg)', color: 'var(--rf-primary)' }}
      >
        <p className="font-display text-4xl tracking-[0.2em] uppercase animate-rf-fade">
          RED FLY
        </p>
        <p className="mt-2 font-display italic text-lg" style={{ color: 'var(--rf-muted)' }}>
          Your Love Story, Beautifully Invited.
        </p>
      </div>
    );
  }

  if (loadError || !payload) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="font-display text-2xl text-[#5B1422]">{loadError}</p>
        <button
          type="button"
          onClick={() => fetchPublic()}
          className="mt-4 px-5 py-2.5 text-sm bg-[#5B1422] text-white cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const activeSettings = previewDraft?.settings || payload.settings;
  const activeTheme = previewDraft?.theme || payload.theme;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--rf-bg)', color: 'var(--rf-text)' }}>
      {/* Admin Live Draft Preview Banner */}
      {previewDraft && adminToken && (
        <div className="bg-[#230C11] text-[#FAF5EC] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 z-50">
          <span>Previewing unpublished draft design changes.</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="inline-flex items-center gap-1 underline text-[#E6C67D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Admin Panel</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDraft(null)}
              className="text-[#D2C2B0] hover:text-white cursor-pointer"
            >
              Exit Preview
            </button>
          </div>
        </div>
      )}

      <Header settings={activeSettings} onNavigate={handleNavigate} />

      <main className="flex-1">
        <HeroSection
          settings={activeSettings}
          theme={activeTheme}
          totalDesigns={payload.templates.length}
          onExplore={() => handleNavigate('gallery', 'all')}
          onCreateInvitation={() => handleOpenOrder(payload.templates[0])}
        />

        <TemplateGallery
          templates={payload.templates}
          theme={activeTheme}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onViewDemo={(tpl) => setDemoTemplate(tpl)}
          onOrderTemplate={(tpl) => handleOpenOrder(tpl)}
        />

        <ServicesSection services={payload.services} settings={activeSettings} />

        <HowItWorksSection />

        <AboutSection settings={activeSettings} />
      </main>

      <Footer
        settings={activeSettings}
        onNavigate={handleNavigate}
        onOpenAdmin={handleOpenAdmin}
      />

      <FloatingWhatsApp settings={activeSettings} />

      <InteractiveInvitationModal
        template={demoTemplate}
        settings={activeSettings}
        onClose={() => setDemoTemplate(null)}
        onOrder={(tpl) => handleOpenOrder(tpl)}
      />

      <OrderModal
        isOpen={orderModalOpen}
        templates={payload.templates}
        selectedTemplate={orderTemplate}
        settings={activeSettings}
        onClose={() => setOrderModalOpen(false)}
      />

      <AdminLoginModal
        isOpen={showAdminLogin}
        brandName={activeSettings.brandName}
        logoUrl={activeSettings.logoUrl}
        onClose={() => setShowAdminLogin(false)}
        onAuthenticated={handleAdminAuthenticated}
      />
    </div>
  );
}
