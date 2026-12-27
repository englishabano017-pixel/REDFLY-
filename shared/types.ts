export type CardCategory = 'hindu' | 'muslim';

export type OrderStatus =
  | 'new'
  | 'contacted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface WeddingFunctionItem {
  name: string;
  date: string;
  time: string;
  venue: string;
  dressCode?: string;
}

export interface TemplatePalette {
  bg: string;
  surface: string;
  accent: string;
  secondary: string;
  text: string;
  mutedText: string;
  border: string;
}

export type TemplateLayoutStyle =
  | 'framed-crest'
  | 'arch-majestic'
  | 'split-editorial'
  | 'minimal-border'
  | 'diamond-center'
  | 'botanical-corners'
  | 'palace-pillars'
  | 'dome-silhouette'
  | 'celestial-night'
  | 'scallop-frame'
  | 'lattice-overlay'
  | 'calligraphy-band'
  | 'mandap-canopy'
  | 'marble-inlay'
  | 'asymmetric-modern';

export type TemplateMotif =
  | 'ganesh'
  | 'jharokha'
  | 'peacock'
  | 'temple'
  | 'lotus'
  | 'marigold'
  | 'mandap'
  | 'sunburst'
  | 'royal-crest'
  | 'floral-garland'
  | 'crescent'
  | 'islamic-arch'
  | 'mosque'
  | 'geometric-star'
  | 'calligraphy'
  | 'mughal-dome'
  | 'emerald-peacock'
  | 'olive-floral'
  | 'lantern'
  | 'arabesque';

export interface TemplatePreviewContent {
  openingInvocation: string;
  openingTranslation?: string;
  brideName: string;
  groomName: string;
  invitationMessage: string;
  brideFamily: string;
  groomFamily: string;
  weddingDate: string;
  weddingTime: string;
  venue: string;
  fullAddress: string;
  mapsUrl: string;
  functions: WeddingFunctionItem[];
  rsvpText: string;
  contactInfo: string;
  closingMessage: string;
}

export interface WeddingTemplate {
  id: string;
  orderIndex: number;
  name: string;
  category: CardCategory;
  styleTag: string;
  description: string;
  featured: boolean;
  coverImage?: string;
  galleryImages?: string[];
  palette: TemplatePalette;
  layoutStyle: TemplateLayoutStyle;
  motif: TemplateMotif;
  typographyVariant: 'classic-serif' | 'editorial-italic' | 'imperial-caps' | 'refined-modern';
  preview: TemplatePreviewContent;
}

export interface WeddingService {
  id: string;
  orderIndex: number;
  title: string;
  description: string;
  icon: string;
  price?: string;
  enabled: boolean;
}

export interface CustomerOrder {
  id: string;
  orderCode: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerWhatsapp: string;
  templateId: string;
  templateName: string;
  templateCategory: CardCategory;
  brideName: string;
  groomName: string;
  weddingDate: string;
  weddingTime: string;
  venue: string;
  fullAddress: string;
  mapsUrl: string;
  brideFamily: string;
  groomFamily: string;
  weddingFunctions: string;
  specialMessage: string;
  additionalRequirements: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  heroHeading: string;
  heroSubheading: string;
  heroImage: string;
  aboutHeading: string;
  aboutBody: string;
  aboutImage: string;
  aboutQuote: string;
  whatsappNumber: string;
  whatsappGreeting: string;
  contactEmail: string;
  contactLocation: string;
  instagramUrl: string;
  facebookUrl: string;
  footerDescription: string;
  copyrightText: string;
  finalBrandMessage: string;
}

export type FontPreset = 'royal-serif' | 'classic-editorial' | 'modern-luxe';
export type ButtonStylePreset = 'sharp-luxury' | 'soft-rounded' | 'editorial-outline';
export type CardLayoutPreset = 'gallery-3' | 'spacious-2' | 'compact-4';

export interface ThemeSettings {
  presetId: string;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  primaryColor: string;
  accentColor: string;
  emeraldAccent: string;
  borderColor: string;
  fontPreset: FontPreset;
  buttonStyle: ButtonStylePreset;
  cardLayout: CardLayoutPreset;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface AdminCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

export interface AppStoreData {
  publishedSettings: SiteSettings;
  draftSettings: SiteSettings;
  publishedTheme: ThemeSettings;
  draftTheme: ThemeSettings;
  templates: WeddingTemplate[];
  services: WeddingService[];
  orders: CustomerOrder[];
  media: MediaAsset[];
  adminCredential: AdminCredential | null;
  orderSequence: number;
  lastPublishedAt: string;
}

export interface PublicPayload {
  settings: SiteSettings;
  theme: ThemeSettings;
  templates: WeddingTemplate[];
  services: WeddingService[];
  lastPublishedAt: string;
}

export interface AdminAuthStatus {
  envConfigured: boolean;
  needsSetup: boolean;
  authenticated: boolean;
}
