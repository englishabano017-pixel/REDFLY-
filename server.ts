import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  CardCategory,
  CustomerOrder,
  MediaAsset,
  OrderStatus,
  SiteSettings,
  ThemeSettings,
  WeddingService,
  WeddingTemplate,
} from './shared/types.js';
import { DEFAULT_THEME_SETTINGS } from './server/seedData.js';
import { UPLOADS_DIR, getStore, mutateStore } from './server/store.js';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Active admin Bearer sessions (in-memory CSPRNG tokens with TTL)
interface SessionRecord {
  createdAt: number;
  expiresAt: number;
}
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, SessionRecord>();

// Simple rate limiter for admin login/setup endpoints
interface RateEntry {
  count: number;
  resetAt: number;
}
const authAttempts = new Map<string, RateEntry>();
const MAX_AUTH_ATTEMPTS = 10;
const AUTH_WINDOW_MS = 15 * 60 * 1000;

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = authAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    authAttempts.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return true;
  }
  if (existing.count >= MAX_AUTH_ATTEMPTS) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getEnvAdminPassword(): string {
  const val = process.env.ADMIN_PASSWORD;
  return typeof val === 'string' ? val.trim() : '';
}

function scryptHashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const resolvedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, resolvedSalt, 64).toString('hex');
  return { salt: resolvedSalt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf-8');
  const bBuf = Buffer.from(b, 'utf-8');
  if (aBuf.length !== bBuf.length) {
    // Still run constant-time comparison on padded copy to avoid early exit leak
    crypto.timingSafeEqual(aBuf, Buffer.alloc(aBuf.length));
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function verifyAdminPassword(candidate: string): boolean {
  if (!candidate || typeof candidate !== 'string') return false;
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return safeCompareStrings(candidate, envPass);
  }
  const cred = getStore().adminCredential;
  if (!cred) return false;
  const { hash } = scryptHashPassword(candidate, cred.salt);
  return safeCompareStrings(hash, cred.hash);
}

function issueSession(): string {
  const now = Date.now();
  for (const [key, record] of sessions.entries()) {
    if (record.expiresAt <= now) sessions.delete(key);
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { createdAt: now, expiresAt: now + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

function isTokenValid(token: string): boolean {
  if (!token) return false;
  const rec = sessions.get(token);
  if (!rec) return false;
  if (rec.expiresAt <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Authentication required. Please sign in again.' });
    return;
  }
  next();
}

function cleanString(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeSafeUrl(value: unknown, maxLen = 500): string {
  const s = cleanString(value, maxLen);
  return isValidSafeUrl(s) ? s : '';
}

function buildWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'new',
  'contacted',
  'in_progress',
  'completed',
  'cancelled',
]);

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  // Basic security headers (no X-Frame-Options to remain iframe-friendly in preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Serve uploaded media safely with strict path confinement
  app.get('/uploads/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(rawName)) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  // Public payload
  app.get('/api/public', (_req, res) => {
    const store = getStore();
    res.json({
      settings: store.publishedSettings,
      theme: store.publishedTheme,
      templates: [...store.templates].sort((a, b) => a.orderIndex - b.orderIndex),
      services: store.services
        .filter((s) => s.enabled)
        .sort((a, b) => a.orderIndex - b.orderIndex),
      lastPublishedAt: store.lastPublishedAt,
    });
  });

  // Public order creation -> persists order & generates WhatsApp message link
  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body || {};
      const customerName = cleanString(body.customerName, 140);
      const customerWhatsapp = cleanString(body.customerWhatsapp, 40);
      const templateId = cleanString(body.templateId, 80);
      const brideName = cleanString(body.brideName, 120);
      const groomName = cleanString(body.groomName, 120);
      const weddingDate = cleanString(body.weddingDate, 80);
      const weddingTime = cleanString(body.weddingTime, 80);
      const venue = cleanString(body.venue, 180);
      const fullAddress = cleanString(body.fullAddress, 400);
      const mapsUrl = sanitizeSafeUrl(body.mapsUrl, 400);
      const brideFamily = cleanString(body.brideFamily, 350);
      const groomFamily = cleanString(body.groomFamily, 350);
      const weddingFunctions = cleanString(body.weddingFunctions, 600);
      const specialMessage = cleanString(body.specialMessage, 600);
      const additionalRequirements = cleanString(body.additionalRequirements, 600);

      if (!customerName || !customerWhatsapp || !brideName || !groomName || !weddingDate || !venue) {
        res.status(400).json({
          error: 'Please fill in all required fields: Customer Name, WhatsApp Number, Bride Name, Groom Name, Wedding Date, and Venue.',
        });
        return;
      }

      const result = await mutateStore((store) => {
        const template = store.templates.find((t) => t.id === templateId);
        const templateName = template?.name || cleanString(body.templateName, 120) || 'Custom Wedding Design';
        const templateCategory: CardCategory =
          template?.category || (body.templateCategory === 'muslim' ? 'muslim' : 'hindu');
        const seq = store.orderSequence++;
        const order: CustomerOrder = {
          id: `ord-${crypto.randomUUID()}`,
          orderCode: `RF-${seq}`,
          createdAt: new Date().toISOString(),
          status: 'new',
          customerName,
          customerWhatsapp,
          templateId: template?.id || templateId || 'custom',
          templateName,
          templateCategory,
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
        };
        store.orders.unshift(order);

        const lines = [
          `Hello ${store.publishedSettings.brandName}! I would like to order a digital wedding invitation.`,
          ``,
          `Order Reference: ${order.orderCode}`,
          `Selected Design: ${order.templateName} (${order.templateCategory === 'hindu' ? 'Hindu' : 'Muslim'})`,
          `Customer Name: ${order.customerName}`,
          `Customer WhatsApp: ${order.customerWhatsapp}`,
          ``,
          `Bride Name: ${order.brideName}`,
          `Groom Name: ${order.groomName}`,
          `Wedding Date: ${order.weddingDate}`,
          order.weddingTime ? `Wedding Time: ${order.weddingTime}` : '',
          `Venue: ${order.venue}`,
          order.fullAddress ? `Address: ${order.fullAddress}` : '',
          order.mapsUrl ? `Google Maps: ${order.mapsUrl}` : '',
          order.brideFamily ? `Bride's Family: ${order.brideFamily}` : '',
          order.groomFamily ? `Groom's Family: ${order.groomFamily}` : '',
          order.weddingFunctions ? `Functions: ${order.weddingFunctions}` : '',
          order.specialMessage ? `Special Message: ${order.specialMessage}` : '',
          order.additionalRequirements ? `Additional Requirements: ${order.additionalRequirements}` : '',
        ].filter(Boolean);

        const message = lines.join('\n');
        const whatsappUrl = buildWhatsappUrl(store.publishedSettings.whatsappNumber, message);
        return {
          order,
          message,
          whatsappUrl,
          whatsappConfigured: store.publishedSettings.whatsappNumber.replace(/[^\d]/g, '').length >= 7,
        };
      });

      res.status(201).json(result);
    } catch {
      res.status(500).json({ error: 'Unable to save your order right now. Please try again.' });
    }
  });

  // Admin auth status
  app.get('/api/admin/auth-status', (req, res) => {
    const store = getStore();
    const envConfigured = getEnvAdminPassword().length > 0;
    const needsSetup = !envConfigured && !store.adminCredential;
    const authenticated = isTokenValid(extractBearerToken(req));
    res.json({ envConfigured, needsSetup, authenticated });
  });

  // One-time first-run admin setup (locks permanently once claimed or when ADMIN_PASSWORD env is set)
  app.post('/api/admin/setup', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const envConfigured = getEnvAdminPassword().length > 0;
    if (envConfigured) {
      res.status(409).json({ error: 'Admin password is managed by the server environment secret.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Please choose an admin password between 8 and 128 characters.' });
      return;
    }
    try {
      const token = await mutateStore((store) => {
        if (store.adminCredential) {
          return null;
        }
        const hashed = scryptHashPassword(password);
        store.adminCredential = {
          salt: hashed.salt,
          hash: hashed.hash,
          updatedAt: new Date().toISOString(),
        };
        return issueSession();
      });
      if (!token) {
        res.status(409).json({ error: 'Admin account has already been set up. Please sign in.' });
        return;
      }
      res.status(201).json({ token });
    } catch {
      res.status(500).json({ error: 'Failed to initialize admin access.' });
    }
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    const store = getStore();
    const envConfigured = getEnvAdminPassword().length > 0;
    if (!envConfigured && !store.adminCredential) {
      res.status(409).json({ error: 'Admin password has not been set up yet.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }
    const token = issueSession();
    res.json({ token, envConfigured });
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Protected: change password
  app.post('/api/admin/change-password', requireAdmin, async (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!verifyAdminPassword(currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    const envConfigured = getEnvAdminPassword().length > 0;
    await mutateStore((store) => {
      const hashed = scryptHashPassword(newPassword);
      store.adminCredential = {
        salt: hashed.salt,
        hash: hashed.hash,
        updatedAt: new Date().toISOString(),
      };
    });
    res.json({
      ok: true,
      envOverrideActive: envConfigured,
      message: envConfigured
        ? 'Backup admin password updated. Note that the ADMIN_PASSWORD environment secret currently overrides login until updated in Settings -> Secrets.'
        : 'Admin password updated successfully.',
    });
  });

  // Protected: get full admin workspace state
  app.get('/api/admin/state', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({
      publishedSettings: store.publishedSettings,
      draftSettings: store.draftSettings,
      publishedTheme: store.publishedTheme,
      draftTheme: store.draftTheme,
      templates: [...store.templates].sort((a, b) => a.orderIndex - b.orderIndex),
      services: [...store.services].sort((a, b) => a.orderIndex - b.orderIndex),
      orders: store.orders,
      media: store.media,
      lastPublishedAt: store.lastPublishedAt,
      envConfigured: getEnvAdminPassword().length > 0,
    });
  });

  // Protected: update draft website & theme settings
  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    try {
      const incomingSettings = req.body?.settings as Partial<SiteSettings> | undefined;
      const incomingTheme = req.body?.theme as Partial<ThemeSettings> | undefined;
      const publishNow = Boolean(req.body?.publishNow);

      const updated = await mutateStore((store) => {
        if (incomingSettings && typeof incomingSettings === 'object') {
          store.draftSettings = {
            brandName: cleanString(incomingSettings.brandName ?? store.draftSettings.brandName, 80) || 'RED FLY',
            tagline: cleanString(incomingSettings.tagline ?? store.draftSettings.tagline, 160),
            logoUrl: sanitizeSafeUrl(incomingSettings.logoUrl ?? store.draftSettings.logoUrl, 500),
            heroHeading: cleanString(incomingSettings.heroHeading ?? store.draftSettings.heroHeading, 180),
            heroSubheading: cleanString(incomingSettings.heroSubheading ?? store.draftSettings.heroSubheading, 420),
            heroImage: sanitizeSafeUrl(incomingSettings.heroImage ?? store.draftSettings.heroImage, 500),
            aboutHeading: cleanString(incomingSettings.aboutHeading ?? store.draftSettings.aboutHeading, 200),
            aboutBody: cleanString(incomingSettings.aboutBody ?? store.draftSettings.aboutBody, 1800),
            aboutImage: sanitizeSafeUrl(incomingSettings.aboutImage ?? store.draftSettings.aboutImage, 500),
            aboutQuote: cleanString(incomingSettings.aboutQuote ?? store.draftSettings.aboutQuote, 180),
            whatsappNumber: cleanString(incomingSettings.whatsappNumber ?? store.draftSettings.whatsappNumber, 30),
            whatsappGreeting: cleanString(incomingSettings.whatsappGreeting ?? store.draftSettings.whatsappGreeting, 300),
            contactEmail: cleanString(incomingSettings.contactEmail ?? store.draftSettings.contactEmail, 140),
            contactLocation: cleanString(incomingSettings.contactLocation ?? store.draftSettings.contactLocation, 180),
            instagramUrl: sanitizeSafeUrl(incomingSettings.instagramUrl ?? store.draftSettings.instagramUrl, 300),
            facebookUrl: sanitizeSafeUrl(incomingSettings.facebookUrl ?? store.draftSettings.facebookUrl, 300),
            footerDescription: cleanString(incomingSettings.footerDescription ?? store.draftSettings.footerDescription, 400),
            copyrightText: cleanString(incomingSettings.copyrightText ?? store.draftSettings.copyrightText, 180),
            finalBrandMessage: cleanString(incomingSettings.finalBrandMessage ?? store.draftSettings.finalBrandMessage, 160),
          };
        }

        if (incomingTheme && typeof incomingTheme === 'object') {
          const validColor = (val: unknown, fallback: string) => {
            const s = cleanString(val, 20);
            return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
          };
          const fontPresets = new Set(['royal-serif', 'classic-editorial', 'modern-luxe']);
          const buttonStyles = new Set(['sharp-luxury', 'soft-rounded', 'editorial-outline']);
          const cardLayouts = new Set(['gallery-3', 'spacious-2', 'compact-4']);

          store.draftTheme = {
            presetId: cleanString(incomingTheme.presetId ?? store.draftTheme.presetId, 50),
            bgColor: validColor(incomingTheme.bgColor, store.draftTheme.bgColor),
            surfaceColor: validColor(incomingTheme.surfaceColor, store.draftTheme.surfaceColor),
            textColor: validColor(incomingTheme.textColor, store.draftTheme.textColor),
            mutedTextColor: validColor(incomingTheme.mutedTextColor, store.draftTheme.mutedTextColor),
            primaryColor: validColor(incomingTheme.primaryColor, store.draftTheme.primaryColor),
            accentColor: validColor(incomingTheme.accentColor, store.draftTheme.accentColor),
            emeraldAccent: validColor(incomingTheme.emeraldAccent, store.draftTheme.emeraldAccent),
            borderColor: validColor(incomingTheme.borderColor, store.draftTheme.borderColor),
            fontPreset: fontPresets.has(String(incomingTheme.fontPreset))
              ? (incomingTheme.fontPreset as ThemeSettings['fontPreset'])
              : store.draftTheme.fontPreset,
            buttonStyle: buttonStyles.has(String(incomingTheme.buttonStyle))
              ? (incomingTheme.buttonStyle as ThemeSettings['buttonStyle'])
              : store.draftTheme.buttonStyle,
            cardLayout: cardLayouts.has(String(incomingTheme.cardLayout))
              ? (incomingTheme.cardLayout as ThemeSettings['cardLayout'])
              : store.draftTheme.cardLayout,
          };
        }

        if (publishNow) {
          store.publishedSettings = { ...store.draftSettings };
          store.publishedTheme = { ...store.draftTheme };
          store.lastPublishedAt = new Date().toISOString();
        }

        return {
          draftSettings: store.draftSettings,
          publishedSettings: store.publishedSettings,
          draftTheme: store.draftTheme,
          publishedTheme: store.publishedTheme,
          lastPublishedAt: store.lastPublishedAt,
        };
      });

      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Unable to save settings.' });
    }
  });

  // Protected: publish draft settings & theme
  app.post('/api/admin/publish', requireAdmin, async (_req, res) => {
    const result = await mutateStore((store) => {
      store.publishedSettings = { ...store.draftSettings };
      store.publishedTheme = { ...store.draftTheme };
      store.lastPublishedAt = new Date().toISOString();
      return {
        publishedSettings: store.publishedSettings,
        publishedTheme: store.publishedTheme,
        lastPublishedAt: store.lastPublishedAt,
      };
    });
    res.json(result);
  });

  // Protected: restore default theme
  app.post('/api/admin/restore-theme', requireAdmin, async (req, res) => {
    const publishNow = Boolean(req.body?.publishNow);
    const result = await mutateStore((store) => {
      store.draftTheme = { ...DEFAULT_THEME_SETTINGS };
      if (publishNow) {
        store.publishedTheme = { ...DEFAULT_THEME_SETTINGS };
        store.lastPublishedAt = new Date().toISOString();
      }
      return {
        draftTheme: store.draftTheme,
        publishedTheme: store.publishedTheme,
        lastPublishedAt: store.lastPublishedAt,
      };
    });
    res.json(result);
  });

  // Protected: templates CRUD
  function sanitizeTemplate(input: any, existing?: WeddingTemplate): WeddingTemplate {
    const category: CardCategory = input?.category === 'muslim' ? 'muslim' : 'hindu';
    const validColor = (val: unknown, fallback: string) => {
      const s = cleanString(val, 20);
      return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
    };
    const defaultPal = existing?.palette || (category === 'muslim'
      ? { bg: '#0C3529', surface: '#114536', accent: '#E0BC70', secondary: '#1B5E49', text: '#FAF6EC', mutedText: '#C5D8CD', border: '#B99446' }
      : { bg: '#4E0E18', surface: '#611320', accent: '#DFB66A', secondary: '#8C2332', text: '#FBF4E7', mutedText: '#E2C9A8', border: '#C69745' });

    const functions = Array.isArray(input?.preview?.functions)
      ? input.preview.functions.slice(0, 10).map((f: any) => ({
          name: cleanString(f?.name, 100),
          date: cleanString(f?.date, 80),
          time: cleanString(f?.time, 60),
          venue: cleanString(f?.venue, 160),
          dressCode: cleanString(f?.dressCode, 120),
        })).filter((f: any) => f.name)
      : existing?.preview.functions || [];

    const galleryImages = Array.isArray(input?.galleryImages)
      ? input.galleryImages.map((u: unknown) => sanitizeSafeUrl(u, 500)).filter(Boolean).slice(0, 8)
      : existing?.galleryImages || [];

    return {
      id: existing?.id || `${category}-${crypto.randomUUID().slice(0, 8)}`,
      orderIndex: typeof input?.orderIndex === 'number' ? input.orderIndex : existing?.orderIndex ?? 999,
      name: cleanString(input?.name, 140) || existing?.name || 'Untitled Wedding Card',
      category,
      styleTag: cleanString(input?.styleTag, 80) || existing?.styleTag || 'Bespoke Luxury',
      description: cleanString(input?.description, 500) || existing?.description || '',
      featured: Boolean(input?.featured),
      coverImage: sanitizeSafeUrl(input?.coverImage ?? existing?.coverImage ?? '', 500) || undefined,
      galleryImages,
      palette: {
        bg: validColor(input?.palette?.bg, defaultPal.bg),
        surface: validColor(input?.palette?.surface, defaultPal.surface),
        accent: validColor(input?.palette?.accent, defaultPal.accent),
        secondary: validColor(input?.palette?.secondary, defaultPal.secondary),
        text: validColor(input?.palette?.text, defaultPal.text),
        mutedText: validColor(input?.palette?.mutedText, defaultPal.mutedText),
        border: validColor(input?.palette?.border, defaultPal.border),
      },
      layoutStyle: (cleanString(input?.layoutStyle, 40) || existing?.layoutStyle || 'framed-crest') as WeddingTemplate['layoutStyle'],
      motif: (cleanString(input?.motif, 40) || existing?.motif || (category === 'muslim' ? 'islamic-arch' : 'ganesh')) as WeddingTemplate['motif'],
      typographyVariant: (cleanString(input?.typographyVariant, 40) || existing?.typographyVariant || 'classic-serif') as WeddingTemplate['typographyVariant'],
      preview: {
        openingInvocation: cleanString(input?.preview?.openingInvocation ?? existing?.preview.openingInvocation, 160),
        openingTranslation: cleanString(input?.preview?.openingTranslation ?? existing?.preview.openingTranslation, 220),
        brideName: cleanString(input?.preview?.brideName ?? existing?.preview.brideName, 120) || 'Bride Name',
        groomName: cleanString(input?.preview?.groomName ?? existing?.preview.groomName, 120) || 'Groom Name',
        invitationMessage: cleanString(input?.preview?.invitationMessage ?? existing?.preview.invitationMessage, 600),
        brideFamily: cleanString(input?.preview?.brideFamily ?? existing?.preview.brideFamily, 300),
        groomFamily: cleanString(input?.preview?.groomFamily ?? existing?.preview.groomFamily, 300),
        weddingDate: cleanString(input?.preview?.weddingDate ?? existing?.preview.weddingDate, 100),
        weddingTime: cleanString(input?.preview?.weddingTime ?? existing?.preview.weddingTime, 100),
        venue: cleanString(input?.preview?.venue ?? existing?.preview.venue, 180),
        fullAddress: cleanString(input?.preview?.fullAddress ?? existing?.preview.fullAddress, 400),
        mapsUrl: sanitizeSafeUrl(input?.preview?.mapsUrl ?? existing?.preview.mapsUrl, 400),
        functions,
        rsvpText: cleanString(input?.preview?.rsvpText ?? existing?.preview.rsvpText, 260),
        contactInfo: cleanString(input?.preview?.contactInfo ?? existing?.preview.contactInfo, 200),
        closingMessage: cleanString(input?.preview?.closingMessage ?? existing?.preview.closingMessage, 320),
      },
    };
  }

  app.post('/api/admin/templates', requireAdmin, async (req, res) => {
    const created = await mutateStore((store) => {
      const nextIndex = store.templates.reduce((max, t) => Math.max(max, t.orderIndex), 0) + 1;
      const item = sanitizeTemplate({ ...req.body, orderIndex: nextIndex });
      store.templates.push(item);
      return item;
    });
    res.status(201).json(created);
  });

  app.put('/api/admin/templates/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const updated = await mutateStore((store) => {
      const idx = store.templates.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      const next = sanitizeTemplate(req.body, store.templates[idx]);
      store.templates[idx] = next;
      return next;
    });
    if (!updated) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/templates/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const removed = await mutateStore((store) => {
      const before = store.templates.length;
      store.templates = store.templates.filter((t) => t.id !== id);
      return store.templates.length < before;
    });
    if (!removed) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Protected: services CRUD
  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    const title = cleanString(req.body?.title, 120);
    if (!title) {
      res.status(400).json({ error: 'Service title is required.' });
      return;
    }
    const created = await mutateStore((store) => {
      const nextIndex = store.services.reduce((max, s) => Math.max(max, s.orderIndex), 0) + 1;
      const item: WeddingService = {
        id: `srv-${crypto.randomUUID().slice(0, 8)}`,
        orderIndex: nextIndex,
        title,
        description: cleanString(req.body?.description, 420),
        icon: cleanString(req.body?.icon, 40) || 'Crown',
        price: cleanString(req.body?.price, 60) || undefined,
        enabled: req.body?.enabled !== false,
      };
      store.services.push(item);
      return item;
    });
    res.status(201).json(created);
  });

  app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const updated = await mutateStore((store) => {
      const idx = store.services.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      const existing = store.services[idx];
      const next: WeddingService = {
        ...existing,
        title: cleanString(req.body?.title ?? existing.title, 120) || existing.title,
        description: cleanString(req.body?.description ?? existing.description, 420),
        icon: cleanString(req.body?.icon ?? existing.icon, 40) || existing.icon,
        price: cleanString(req.body?.price ?? existing.price ?? '', 60) || undefined,
        enabled: typeof req.body?.enabled === 'boolean' ? req.body.enabled : existing.enabled,
      };
      store.services[idx] = next;
      return next;
    });
    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const removed = await mutateStore((store) => {
      const before = store.services.length;
      store.services = store.services.filter((s) => s.id !== id);
      return store.services.length < before;
    });
    if (!removed) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Protected: orders management
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: getStore().orders });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const status = req.body?.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const updated = await mutateStore((store) => {
      const found = store.orders.find((o) => o.id === id);
      if (!found) return null;
      found.status = status;
      return found;
    });
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const removed = await mutateStore((store) => {
      const before = store.orders.length;
      store.orders = store.orders.filter((o) => o.id !== id);
      return store.orders.length < before;
    });
    if (!removed) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Protected: media upload (base64 data URL with strict MIME & magic-byte validation)
  app.post('/api/admin/media', requireAdmin, async (req, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const originalName = cleanString(req.body?.filename, 140) || 'image';
      const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are accepted.' });
        return;
      }
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file must be under 3 MB.' });
        return;
      }
      const detected = detectImageExtension(buffer);
      if (!detected) {
        res.status(400).json({ error: 'Invalid image file signature.' });
        return;
      }
      const id = `media-${crypto.randomUUID().slice(0, 12)}`;
      const storedFilename = `${id}${detected.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, storedFilename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      const asset: MediaAsset = {
        id,
        filename: storedFilename,
        url: `/uploads/${storedFilename}`,
        originalName,
        mimeType: detected.mime,
        sizeBytes: buffer.length,
        uploadedAt: new Date().toISOString(),
      };
      await mutateStore((store) => {
        store.media.unshift(asset);
      });
      res.status(201).json(asset);
    } catch {
      res.status(500).json({ error: 'Failed to upload image.' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
    const id = req.params.id;
    const removed = await mutateStore((store) => {
      const idx = store.media.findIndex((m) => m.id === id);
      if (idx === -1) return null;
      const [item] = store.media.splice(idx, 1);
      return item;
    });
    if (!removed) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, path.basename(removed.filename));
    if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.json({ ok: true });
  });

  // Mount Vite middleware in dev or serve built static files in production
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RED FLY server listening on http://localhost:${PORT}`);
  });
}

createApp();
