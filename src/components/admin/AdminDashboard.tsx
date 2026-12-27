import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Eye,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import type {
  CardCategory,
  CustomerOrder,
  MediaAsset,
  OrderStatus,
  SiteSettings,
  ThemeSettings,
  WeddingService,
  WeddingTemplate,
} from '../../../shared/types';
import { THEME_PRESETS } from '../../utils/themePresets';
import { buildWhatsAppUrl, formatFileSize } from '../../utils/whatsapp';
import { BrandMark } from '../BrandMark';
import { TemplateEditorModal } from './TemplateEditorModal';

type AdminTab =
  | 'website'
  | 'design'
  | 'templates'
  | 'orders'
  | 'services'
  | 'media'
  | 'security';

interface AdminDashboardProps {
  token: string;
  onExitPreview: (draftSettings: SiteSettings, draftTheme: ThemeSettings) => void;
  onPublished: () => void;
  onLogout: () => void;
}

const SERVICE_ICONS = [
  'Mail', 'Flame', 'Moon', 'Film', 'CalendarHeart', 'Video',
  'Sun', 'Flower2', 'Music', 'Gem', 'Star', 'CheckCircle2',
  'Palette', 'Users', 'Crown',
];

export function AdminDashboard({
  token,
  onExitPreview,
  onPublished,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('website');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [draftSettings, setDraftSettings] = useState<SiteSettings | null>(null);
  const [draftTheme, setDraftTheme] = useState<ThemeSettings | null>(null);
  const [templates, setTemplates] = useState<WeddingTemplate[]>([]);
  const [services, setServices] = useState<WeddingService[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState('');

  // Templates tab state
  const [tplFilter, setTplFilter] = useState<'all' | CardCategory>('all');
  const [editingTpl, setEditingTpl] = useState<WeddingTemplate | null | 'new'>(null);

  // Orders tab state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Services tab state
  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvPrice, setNewSrvPrice] = useState('');
  const [newSrvIcon, setNewSrvIcon] = useState('Crown');

  // Security tab state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Media copy feedback
  const [copiedMediaId, setCopiedMediaId] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const fetchAdminState = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/state', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      setDraftSettings(data.draftSettings);
      setDraftTheme(data.draftTheme);
      setTemplates(data.templates || []);
      setServices(data.services || []);
      setOrders(data.orders || []);
      setMedia(data.media || []);
      setEnvConfigured(Boolean(data.envConfigured));
      setLastPublishedAt(data.lastPublishedAt || '');
    } catch {
      setError('Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminState();
  }, [token]);

  const handleSaveSettings = async (publishNow = false) => {
    if (!draftSettings || !draftTheme) return;
    setError('');
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ settings: draftSettings, theme: draftTheme, publishNow }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || 'Could not save settings.');
      return;
    }
    setDraftSettings(data.draftSettings);
    setDraftTheme(data.draftTheme);
    setLastPublishedAt(data.lastPublishedAt);
    if (publishNow) {
      onPublished();
      showToast('Changes published live to the public website.');
    } else {
      showToast('Draft changes saved.');
    }
  };

  const handleRestoreTheme = async () => {
    const res = await fetch('/api/admin/restore-theme', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ publishNow: false }),
    });
    const data = await res.json();
    if (res.ok) {
      setDraftTheme(data.draftTheme);
      showToast('Default luxury theme restored in draft. Click Publish to apply live.');
    }
  };

  const handleUploadFile = async (file: File): Promise<MediaAsset | null> => {
    if (file.size > 3 * 1024 * 1024) {
      setError('Please upload JPEG, PNG, or WebP images smaller than 3 MB.');
      return null;
    }
    setUploadingMedia(true);
    setError('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Image upload failed.');
        return null;
      }
      setMedia((prev) => [data, ...prev]);
      showToast('Image uploaded to media library.');
      return data as MediaAsset;
    } catch {
      setError('Error reading or uploading image.');
      return null;
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMedia((prev) => prev.filter((m) => m.id !== id));
      showToast('Media deleted.');
    }
  };

  const handleSaveTemplate = async (payload: Partial<WeddingTemplate>, existingId?: string) => {
    const res = await fetch(
      existingId ? `/api/admin/templates/${existingId}` : '/api/admin/templates',
      {
        method: existingId ? 'PUT' : 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || 'Could not save template.');
      return;
    }
    if (existingId) {
      setTemplates((prev) => prev.map((t) => (t.id === existingId ? data : t)));
      showToast('Template updated.');
    } else {
      setTemplates((prev) => [...prev, data]);
      showToast('New template created.');
    }
    onPublished();
  };

  const handleDeleteTemplate = async (id: string) => {
    const res = await fetch(`/api/admin/templates/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      showToast('Template deleted.');
      onPublished();
    }
  };

  const handleToggleTemplateFeatured = async (tpl: WeddingTemplate) => {
    await handleSaveTemplate({ ...tpl, featured: !tpl.featured }, tpl.id);
  };

  const handleAddService = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSrvTitle.trim()) return;
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: newSrvTitle,
        description: newSrvDesc,
        price: newSrvPrice,
        icon: newSrvIcon,
        enabled: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setServices((prev) => [...prev, data]);
      setNewSrvTitle('');
      setNewSrvDesc('');
      setNewSrvPrice('');
      showToast('Service added.');
      onPublished();
    }
  };

  const handleUpdateService = async (srv: WeddingService) => {
    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify(srv),
    });
    if (res.ok) {
      const updated = await res.json();
      setServices((prev) => prev.map((s) => (s.id === srv.id ? updated : s)));
      showToast('Service updated.');
      onPublished();
    }
  };

  const handleDeleteService = async (id: string) => {
    const res = await fetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      showToast('Service removed.');
      onPublished();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast('Order status updated.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast('Order deleted.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    showToast(data.message || 'Password updated.');
  };

  const filteredTemplates = templates.filter((t) => tplFilter === 'all' || t.category === tplFilter);
  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderCode.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.templateName.toLowerCase().includes(q) ||
      o.brideName.toLowerCase().includes(q) ||
      o.groomName.toLowerCase().includes(q)
    );
  });

  if (loading || !draftSettings || !draftTheme) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF7F2]">
        <p className="font-display text-2xl" style={{ color: 'var(--rf-primary)' }}>
          Loading Admin Studio...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F4EE] text-[#231618]">
      {/* Left Navigation Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#230C11] text-[#F4ECDF] flex flex-col border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="px-6 py-5 border-b border-white/10">
          <BrandMark brandName={draftSettings.brandName} logoUrl={draftSettings.logoUrl} variant="light" size="sm" />
          <p className="text-[11px] text-[#CBB89B] mt-2">Admin Studio Dashboard</p>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-3 gap-1">
          {[
            { id: 'website' as const, label: 'Website', Icon: LayoutDashboard },
            { id: 'design' as const, label: 'Design & Theme', Icon: Palette },
            { id: 'templates' as const, label: `Wedding Cards (${templates.length})`, Icon: Layers },
            { id: 'orders' as const, label: `Orders (${orders.length})`, Icon: ShoppingBag },
            { id: 'services' as const, label: `Services (${services.length})`, Icon: Wrench },
            { id: 'media' as const, label: `Media (${media.length})`, Icon: ImageIcon },
            { id: 'security' as const, label: 'Security', Icon: Lock },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded cursor-pointer transition-colors ${
                  active ? 'bg-[#C59A4B] text-[#1E1012]' : 'text-[#DFD2C0] hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => onExitPreview(draftSettings, draftTheme)}
            className="w-full py-2.5 px-3 text-xs font-medium border border-white/25 text-[#FAF5EC] hover:bg-white/10 inline-flex items-center justify-center gap-2 cursor-pointer rf-btn-radius"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Website</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 px-3 text-xs font-medium text-[#D6B8B8] hover:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E5DDD1] px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#5B1422] leading-tight capitalize">
              {activeTab === 'design' ? 'Design Customization' : activeTab === 'website' ? 'Website Management' : activeTab}
            </h1>
            {lastPublishedAt && (
              <p className="text-[11px] text-[#7A6A65] tabular-nums">
                Last published {new Date(lastPublishedAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSaveSettings(false)}
              className="px-4 py-2 text-xs font-medium border border-[#D8CDBE] bg-white hover:bg-[#FAF7F2] inline-flex items-center gap-1.5 cursor-pointer rf-btn-radius"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveSettings(true)}
              className="px-4 py-2 text-xs font-medium bg-[#5B1422] text-[#FAF6EE] hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer rf-btn-radius"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Publish Live</span>
            </button>
            <button
              type="button"
              onClick={() => onExitPreview(draftSettings, draftTheme)}
              className="lg:hidden px-3 py-2 text-xs font-medium border border-[#D8CDBE] bg-white cursor-pointer rf-btn-radius"
            >
              Preview
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden px-3 py-2 text-xs font-medium text-[#7A1C1C] cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Notifications */}
        {(toast || error) && (
          <div className="px-5 sm:px-8 pt-4">
            {toast && (
              <div className="p-3 bg-[#EDF5F1] border border-[#96C2AC] text-[#134A3B] text-xs font-medium flex items-center justify-between">
                <span>{toast}</span>
                <Check className="w-4 h-4" />
              </div>
            )}
            {error && (
              <div className="p-3 bg-[#FDF2F2] border border-[#CF8888] text-[#7A1C1C] text-xs font-medium">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Active Panel */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full">
          {/* A. WEBSITE MANAGEMENT */}
          {activeTab === 'website' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5DDD1] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Brand Identity &amp; WhatsApp</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Website / Brand Name</label>
                    <input
                      value={draftSettings.brandName}
                      onChange={(e) => setDraftSettings({ ...draftSettings, brandName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Brand Tagline</label>
                    <input
                      value={draftSettings.tagline}
                      onChange={(e) => setDraftSettings({ ...draftSettings, tagline: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Business WhatsApp Number</label>
                    <input
                      value={draftSettings.whatsappNumber}
                      onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
                      placeholder="[ENTER YOUR WHATSAPP NUMBER WITH COUNTRY CODE]"
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Custom Logo URL (optional)</label>
                    <div className="flex gap-2">
                      <input
                        value={draftSettings.logoUrl}
                        onChange={(e) => setDraftSettings({ ...draftSettings, logoUrl: e.target.value })}
                        placeholder="Leave blank to use royal emblem"
                        className="flex-1 px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                      />
                      <label className="px-3 py-2 text-xs border border-[#DDD4C6] bg-[#FAF7F2] cursor-pointer inline-flex items-center gap-1 whitespace-nowrap rf-btn-radius">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const a = await handleUploadFile(f);
                            if (a) setDraftSettings({ ...draftSettings, logoUrl: a.url });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Default WhatsApp Greeting</label>
                  <input
                    value={draftSettings.whatsappGreeting}
                    onChange={(e) => setDraftSettings({ ...draftSettings, whatsappGreeting: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5DDD1] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Homepage &amp; About Copy</h2>
                <div>
                  <label className="block text-xs font-medium mb-1">Hero Heading</label>
                  <input
                    value={draftSettings.heroHeading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroHeading: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Hero Subheading</label>
                  <textarea
                    rows={2}
                    value={draftSettings.heroSubheading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroSubheading: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">About Heading</label>
                  <input
                    value={draftSettings.aboutHeading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, aboutHeading: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">About Description</label>
                  <textarea
                    rows={3}
                    value={draftSettings.aboutBody}
                    onChange={(e) => setDraftSettings({ ...draftSettings, aboutBody: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5DDD1] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Social Links &amp; Footer</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Instagram URL</label>
                    <input
                      value={draftSettings.instagramUrl}
                      onChange={(e) => setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Facebook URL</label>
                    <input
                      value={draftSettings.facebookUrl}
                      onChange={(e) => setDraftSettings({ ...draftSettings, facebookUrl: e.target.value })}
                      placeholder="https://facebook.com/..."
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Contact Email (optional)</label>
                    <input
                      value={draftSettings.contactEmail}
                      onChange={(e) => setDraftSettings({ ...draftSettings, contactEmail: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Copyright Text</label>
                    <input
                      value={draftSettings.copyrightText}
                      onChange={(e) => setDraftSettings({ ...draftSettings, copyrightText: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Footer Description</label>
                  <textarea
                    rows={2}
                    value={draftSettings.footerDescription}
                    onChange={(e) => setDraftSettings({ ...draftSettings, footerDescription: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
              </div>
            </div>
          )}

          {/* B. DESIGN CUSTOMIZATION */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5DDD1] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="font-display text-xl font-semibold text-[#5B1422]">Luxury Design Presets</h2>
                  <button
                    type="button"
                    onClick={handleRestoreTheme}
                    className="px-3 py-1.5 text-xs border border-[#DDD4C6] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#FAF7F2] rf-btn-radius"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Default Theme</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {THEME_PRESETS.map((preset) => {
                    const active = draftTheme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setDraftTheme({ ...preset.theme })}
                        className={`p-4 border text-left transition-colors cursor-pointer rf-btn-radius ${
                          active ? 'border-[#5B1422] bg-[#FAF4F0]' : 'border-[#E5DDD1] bg-white hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-display text-lg font-semibold text-[#231618]">{preset.label}</span>
                          <div className="flex gap-1">
                            {[preset.theme.bgColor, preset.theme.primaryColor, preset.theme.accentColor, preset.theme.emeraldAccent].map((c, idx) => (
                              <span key={idx} className="h-4 w-4 border border-black/15" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-[#6B585B]">{preset.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E5DDD1] p-6 space-y-5">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Fine-Tune Colors &amp; Layout</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {([
                    ['bgColor', 'Background'],
                    ['surfaceColor', 'Surface / Card'],
                    ['textColor', 'Body Text'],
                    ['mutedTextColor', 'Muted Text'],
                    ['primaryColor', 'Primary Brand'],
                    ['accentColor', 'Gold Accent'],
                    ['emeraldAccent', 'WhatsApp Emerald'],
                    ['borderColor', 'Hairline Border'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="text-xs flex flex-col gap-1.5">
                      <span>{label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draftTheme[key]}
                          onChange={(e) => setDraftTheme({ ...draftTheme, [key]: e.target.value, presetId: 'custom' })}
                          className="h-9 w-12 border border-[#DDD4C6] cursor-pointer"
                        />
                        <span className="text-[11px] font-mono text-[#6B585B]">{draftTheme[key]}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#ECE4D8]">
                  <div>
                    <label className="block text-xs font-medium mb-1">Font Style</label>
                    <select
                      value={draftTheme.fontPreset}
                      onChange={(e) => setDraftTheme({ ...draftTheme, fontPreset: e.target.value as ThemeSettings['fontPreset'] })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    >
                      <option value="royal-serif">Royal Serif</option>
                      <option value="classic-editorial">Classic Editorial</option>
                      <option value="modern-luxe">Modern Luxe Sans</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Button Style</label>
                    <select
                      value={draftTheme.buttonStyle}
                      onChange={(e) => setDraftTheme({ ...draftTheme, buttonStyle: e.target.value as ThemeSettings['buttonStyle'] })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    >
                      <option value="sharp-luxury">Sharp Luxury</option>
                      <option value="soft-rounded">Soft Rounded</option>
                      <option value="editorial-outline">Editorial Outline</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Gallery Card Layout</label>
                    <select
                      value={draftTheme.cardLayout}
                      onChange={(e) => setDraftTheme({ ...draftTheme, cardLayout: e.target.value as ThemeSettings['cardLayout'] })}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    >
                      <option value="gallery-3">3 Columns (Balanced)</option>
                      <option value="spacious-2">2 Columns (Spacious)</option>
                      <option value="compact-4">4 Columns (Compact)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* C. WEDDING CARD MANAGEMENT */}
          {activeTab === 'templates' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {(['all', 'hindu', 'muslim'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTplFilter(cat)}
                      className={`px-3.5 py-2 text-xs font-medium border cursor-pointer rf-btn-radius ${
                        tplFilter === cat ? 'bg-[#5B1422] text-white border-[#5B1422]' : 'bg-white border-[#DDD4C6]'
                      }`}
                    >
                      {cat === 'all' ? 'All' : cat === 'hindu' ? 'Hindu' : 'Muslim'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setEditingTpl('new')}
                  className="px-4 py-2 text-xs font-medium bg-[#134A3B] text-white inline-flex items-center gap-1.5 cursor-pointer rf-btn-radius"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Template</span>
                </button>
              </div>

              <div className="bg-white border border-[#E5DDD1] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#E5DDD1] bg-[#FAF7F2] text-xs uppercase tracking-[0.08em] text-[#6B585B]">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Template Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Style</th>
                      <th className="py-3 px-4">Featured</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DC]">
                    {filteredTemplates.map((tpl) => (
                      <tr key={tpl.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-3 px-4 text-xs tabular-nums text-[#7A6A65]">{tpl.orderIndex}</td>
                        <td className="py-3 px-4 font-medium">{tpl.name}</td>
                        <td className="py-3 px-4 text-xs capitalize">{tpl.category}</td>
                        <td className="py-3 px-4 text-xs text-[#6B585B]">{tpl.styleTag}</td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleTemplateFeatured(tpl)}
                            className="text-xs underline cursor-pointer"
                            style={{ color: tpl.featured ? '#134A3B' : '#7A6A65' }}
                          >
                            {tpl.featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setEditingTpl(tpl)}
                            className="text-xs font-medium text-[#5B1422] mr-3 hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(tpl.id)}
                            className="text-xs text-[#9B2C2C] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* D. ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6A65]" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search by order code, customer, design, or couple..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#DDD4C6] rf-btn-radius"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderStatus)}
                  className="px-3 py-2 text-sm bg-white border border-[#DDD4C6] rf-btn-radius"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white border border-[#E5DDD1] p-12 text-center">
                  <p className="font-display text-2xl text-[#5B1422]">No customer orders yet</p>
                  <p className="text-xs text-[#6B585B] mt-2">
                    Orders submitted through the website order form will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => {
                    const expanded = expandedOrderId === order.id;
                    const customerWa = buildWhatsAppUrl(
                      order.customerWhatsapp,
                      `Hello ${order.customerName}, thank you for your RED FLY order ${order.orderCode} for "${order.templateName}".`
                    );
                    return (
                      <div key={order.id} className="bg-white border border-[#E5DDD1] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#7A6A65] tabular-nums">
                              {order.orderCode} · {new Date(order.createdAt).toLocaleString()}
                            </p>
                            <h3 className="font-display text-xl font-semibold text-[#5B1422]">
                              {order.customerName} — {order.brideName} &amp; {order.groomName}
                            </h3>
                            <p className="text-xs text-[#6B585B] mt-0.5">
                              {order.templateName} ({order.templateCategory}) · {order.weddingDate} · {order.venue}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                              className="px-2.5 py-1.5 text-xs border border-[#DDD4C6] bg-[#FAF7F2] rf-btn-radius"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>

                            <a
                              href={customerWa}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 text-xs font-medium bg-[#134A3B] text-white inline-flex items-center gap-1 rf-btn-radius"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                              className="px-2.5 py-1.5 text-xs border border-[#DDD4C6] cursor-pointer rf-btn-radius"
                            >
                              {expanded ? 'Hide' : 'Details'}
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-4 pt-4 border-t border-[#ECE4D8] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4A3B3D]">
                            <p><strong>Customer WhatsApp:</strong> {order.customerWhatsapp}</p>
                            <p><strong>Wedding Time:</strong> {order.weddingTime || '—'}</p>
                            <p><strong>Full Address:</strong> {order.fullAddress || '—'}</p>
                            <p><strong>Google Maps:</strong> {order.mapsUrl || '—'}</p>
                            <p><strong>Bride&apos;s Family:</strong> {order.brideFamily || '—'}</p>
                            <p><strong>Groom&apos;s Family:</strong> {order.groomFamily || '—'}</p>
                            <p className="sm:col-span-2"><strong>Functions:</strong> {order.weddingFunctions || '—'}</p>
                            <p className="sm:col-span-2"><strong>Special Message:</strong> {order.specialMessage || '—'}</p>
                            <p className="sm:col-span-2"><strong>Requirements:</strong> {order.additionalRequirements || '—'}</p>
                            <div className="sm:col-span-2 pt-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order.id)}
                                className="text-xs text-[#9B2C2C] hover:underline cursor-pointer"
                              >
                                Delete Order Record
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* E. SERVICES MANAGEMENT */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <form onSubmit={handleAddService} className="bg-white border border-[#E5DDD1] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Add New Service</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={newSrvTitle}
                    onChange={(e) => setNewSrvTitle(e.target.value)}
                    placeholder="Service Title"
                    className="px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                  <input
                    value={newSrvPrice}
                    onChange={(e) => setNewSrvPrice(e.target.value)}
                    placeholder="Optional Price / Package label"
                    className="px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  />
                  <select
                    value={newSrvIcon}
                    onChange={(e) => setNewSrvIcon(e.target.value)}
                    className="px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                  >
                    {SERVICE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={newSrvDesc}
                  onChange={(e) => setNewSrvDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-medium bg-[#5B1422] text-white cursor-pointer rf-btn-radius"
                >
                  Add Service
                </button>
              </form>

              <div className="space-y-3">
                {services.map((srv) => (
                  <div key={srv.id} className="bg-white border border-[#E5DDD1] p-5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        value={srv.title}
                        onChange={(e) => setServices((list) => list.map((s) => (s.id === srv.id ? { ...s, title: e.target.value } : s)))}
                        className="px-3 py-2 text-sm border border-[#DDD4C6] font-medium rf-btn-radius"
                      />
                      <input
                        value={srv.price || ''}
                        onChange={(e) => setServices((list) => list.map((s) => (s.id === srv.id ? { ...s, price: e.target.value } : s)))}
                        placeholder="Optional price"
                        className="px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={srv.enabled}
                            onChange={(e) => {
                              const next = { ...srv, enabled: e.target.checked };
                              setServices((list) => list.map((s) => (s.id === srv.id ? next : s)));
                              handleUpdateService(next);
                            }}
                          />
                          <span>{srv.enabled ? 'Enabled' : 'Disabled'}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateService(srv)}
                            className="text-xs font-medium text-[#134A3B] hover:underline cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(srv.id)}
                            className="text-xs text-[#9B2C2C] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                    <input
                      value={srv.description}
                      onChange={(e) => setServices((list) => list.map((s) => (s.id === srv.id ? { ...s, description: e.target.value } : s)))}
                      className="w-full px-3 py-2 text-xs border border-[#DDD4C6] text-[#6B585B] rf-btn-radius"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F. MEDIA MANAGEMENT */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5DDD1] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#5B1422]">Media Library</h2>
                  <p className="text-xs text-[#6B585B] mt-1">
                    Upload wedding images or card preview assets (JPEG, PNG, WebP · max 3 MB).
                  </p>
                </div>
                <label className="px-5 py-2.5 text-xs font-medium bg-[#5B1422] text-white inline-flex items-center gap-2 cursor-pointer rf-btn-radius shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingMedia ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadFile(f);
                    }}
                  />
                </label>
              </div>

              {media.length === 0 ? (
                <div className="bg-white border border-[#E5DDD1] p-12 text-center text-sm text-[#6B585B]">
                  No uploaded media assets yet. Use the button above to upload custom images.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {media.map((asset) => (
                    <div key={asset.id} className="bg-white border border-[#E5DDD1] overflow-hidden flex flex-col">
                      <div className="aspect-square bg-[#F2ECE3] overflow-hidden">
                        <img src={asset.url} alt={asset.originalName} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3 text-xs space-y-2">
                        <p className="truncate font-medium">{asset.originalName}</p>
                        <p className="text-[11px] text-[#7A6A65] tabular-nums">{formatFileSize(asset.sizeBytes)}</p>
                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(asset.url);
                                setCopiedMediaId(asset.id);
                                setTimeout(() => setCopiedMediaId(null), 1500);
                              } catch {
                                setCopiedMediaId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[#5B1422] hover:underline cursor-pointer"
                          >
                            {copiedMediaId === asset.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedMediaId === asset.id ? 'Copied' : 'Copy URL'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset.id)}
                            className="text-[#9B2C2C] hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* G. SECURITY & PASSWORD MANAGEMENT */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-xl">
              <div className="bg-white border border-[#E5DDD1] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#5B1422]">Change Admin Password</h2>
                {envConfigured && (
                  <p className="text-xs p-3 bg-[#FAF4E8] border border-[#DFC793] text-[#5B451B] leading-relaxed">
                    Notice: The protected environment variable <strong>ADMIN_PASSWORD</strong> is currently set. Updating the password here saves a backup credential, while the environment secret remains active until updated in Settings &rarr; Secrets.
                  </p>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">New Password (min 8 characters)</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DDD4C6] rf-btn-radius"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-medium bg-[#5B1422] text-white cursor-pointer rf-btn-radius"
                  >
                    Update Admin Password
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {editingTpl && (
        <TemplateEditorModal
          initial={editingTpl === 'new' ? null : editingTpl}
          media={media}
          onUploadFile={handleUploadFile}
          onSave={handleSaveTemplate}
          onClose={() => setEditingTpl(null)}
        />
      )}
    </div>
  );
}
