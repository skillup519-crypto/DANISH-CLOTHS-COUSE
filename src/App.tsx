/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
  Link as LinkIcon,
  AlertCircle,
  Loader2,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types & Defaults
// ---------------------------------------------------------------------------

interface SuitItem {
  id: string;
  name: string;
  price: number;
  category: string;
  fabric: string;
  description: string;
  stock: 'In Stock' | 'Out of Stock';
  image: string;
}

interface StoreSettings {
  storeName: string;
  address: string;
  whatsappNumber: string;
  currency: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
}

interface BoutiqueState {
  settings: StoreSettings;
  categories: string[];
  suits: SuitItem[];
}

// Supabase JS v2 CDN credentials
const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_no5JmeWB35uDA12KbmFUWQ_S9ou_es2';
const STORE_TABLE = 'store_data';
const STORE_ROW_ID = 1;
const AUTH_SESSION_KEY = 'dch_admin_session_v1';

interface SupabaseQueryResult<T = unknown> {
  data: T | null;
  error: { message: string } | null;
}

interface SupabaseTableClient {
  select: (columns: string) => {
    eq: (col: string, val: unknown) => {
      maybeSingle: () => Promise<SupabaseQueryResult<{ data: unknown }>>;
    };
  };
  upsert: (values: Record<string, unknown>) => Promise<SupabaseQueryResult>;
}

interface SupabaseClientLike {
  from: (table: string) => SupabaseTableClient;
}

declare global {
  interface Window {
    supabase?: {
      createClient: (url: string, key: string) => SupabaseClientLike;
    };
  }
}

const DEFAULT_HERO_PRIMARY = '/src/assets/images/velvet_bridal_suit_1798517816498.jpg';
const DEFAULT_HERO_SECONDARY = '/src/assets/images/banarasi_silk_suit_1798517816324.jpg';

const DEFAULT_STATE: BoutiqueState = {
  settings: {
    storeName: 'DANISH CLOTHS HOUSE',
    address: 'AZMI MARKET',
    whatsappNumber: '917985606830',
    currency: '₹',
    heroTitle: 'Timeless Indian Craft, Tailored for Every Occasion',
    heroSubtitle:
      'Discover hand-selected Banarasi silks, bridal velvet ensembles, breezy Pakistani lawn, and everyday pure cotton suits at Azmi Market. Direct ordering on WhatsApp.',
    heroImage: DEFAULT_HERO_PRIMARY,
  },
  categories: ['Party Wear', 'Cotton Suits', 'Bridal / Heavy Work', 'Daily Wear'],
  suits: [
    {
      id: 'suit-velvet-bridal',
      name: 'Noor-e-Zardozi Velvet Bridal Suit',
      price: 6850,
      category: 'Bridal / Heavy Work',
      fabric: 'Micro-Velvet · Antique Gold Zardozi & Dabka Work',
      description:
        'An heirloom deep burgundy wine micro-velvet ensemble finished with intricate antique gold zardozi and dabka handwork along the yoke, cuffs, and scalloped hem. Paired with matching velvet salwar and a richly bordered sheer net dupatta crafted for nikah, wedding receptions, and festive nights.',
      stock: 'In Stock',
      image: '/src/assets/images/velvet_bridal_suit_1798517816498.jpg',
    },
    {
      id: 'suit-banarasi-silk',
      name: 'Royal Maroon Banarasi Katan Silk Suit',
      price: 4450,
      category: 'Party Wear',
      fabric: 'Pure Banarasi Katan Silk · Woven Zari Brocade',
      description:
        'Woven with fine antique gold zari booti motifs on lustrous royal maroon katan silk. Features a richly framed neckline panel, matching tapered bottom fabric, and a statement scalloped zari border silk dupatta designed for weddings and family celebrations.',
      stock: 'In Stock',
      image: '/src/assets/images/banarasi_silk_suit_1798517816324.jpg',
    },
    {
      id: 'suit-pakistani-lawn',
      name: 'Sage Chikankari Pakistani Lawn Suit',
      price: 2650,
      category: 'Cotton Suits',
      fabric: 'Premium Pakistani Lawn · Floral Thread Embroidery',
      description:
        'Breathable soft sage mint lawn three-piece suit elevated with crisp ivory chikankari floral threadwork across the placket, front panel, and sleeves. Comes with matching solid lawn bottoms and an airy floral-printed scalloped organza dupatta.',
      stock: 'In Stock',
      image: '/src/assets/images/pakistani_lawn_suit_1798517816410.jpg',
    },
    {
      id: 'suit-georgette-embroidery',
      name: 'Dusty Rose Georgette Anarkali Suit',
      price: 3890,
      category: 'Party Wear',
      fabric: 'Heavy Viscose Georgette · Sequin & Resham Work',
      description:
        'Flowing floor-grazing dusty rose anarkali silhouette cut from supple georgette and finished with delicate hand-applied silver-gold sequin and resham embroidery across the neckline and flared border. Includes matching churidar lining fabric and an embroidered sheer dupatta.',
      stock: 'In Stock',
      image: '/src/assets/images/georgette_embroidery_suit_1798517816319.jpg',
    },
    {
      id: 'suit-chanderi-party',
      name: 'Champagne Gold Chanderi Silk Suit',
      price: 3290,
      category: 'Party Wear',
      fabric: 'Chanderi Silk-Cotton · Zari Booti & Tissue Dupatta',
      description:
        'Understated champagne ivory Chanderi silk-cotton straight suit adorned with delicate woven antique gold booti patterns and fine zari sleeve borders. Finished with an iridescent gold tissue organza dupatta featuring traditional paisley woven pallus.',
      stock: 'Out of Stock',
      image: '/src/assets/images/chanderi_party_suit_1798517817292.jpg',
    },
    {
      id: 'suit-cotton-printed',
      name: 'Mustard Indigo Handblock Cotton Suit',
      price: 1350,
      category: 'Daily Wear',
      fabric: '100% Pure Jaipur Cotton · Malmal Dupatta',
      description:
        'Effortless everyday comfort in breathable handblock printed Jaipur cotton pairing warm mustard ochre with deep indigo floral motifs. Includes contrasting cream block-printed trouser fabric and a featherlight bordered malmal cotton dupatta.',
      stock: 'In Stock',
      image: '/src/assets/images/cotton_printed_suit_1798517816690.jpg',
    },
  ],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sanitizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits || '917985606830';
}

function formatPhoneDisplay(raw: string): string {
  const digits = sanitizeWhatsappNumber(raw);
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2)}`;
  }
  return `+${digits}`;
}

function formatPriceINR(amount: number, currency = '₹'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${currency}${safeAmount.toLocaleString('en-IN')}`;
}

function buildWhatsAppOrderUrl(settings: StoreSettings, suit: SuitItem): string {
  const phone = sanitizeWhatsappNumber(settings.whatsappNumber);
  const formattedPrice = Number.isFinite(suit.price)
    ? suit.price.toLocaleString('en-IN')
    : String(suit.price);
  const message = `Assalamualaykum / Hello ${settings.storeName}, I want to order: ${suit.name} - Price: ${settings.currency}${formattedPrice}. Please share availability.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function buildWhatsAppContactUrl(settings: StoreSettings): string {
  const phone = sanitizeWhatsappNumber(settings.whatsappNumber);
  const message = `Assalamualaykum / Hello ${settings.storeName}, I would like to inquire about your latest ladies' suit collection.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function isSupabaseConfigured(): boolean {
  const url = SUPABASE_URL.trim();
  const key = SUPABASE_ANON_KEY.trim();
  if (!url || !key) return false;
  if (url === 'YAHAN_APNA_PROJECT_URL_PASTE_KAREIN') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

let cachedSupabaseClient: SupabaseClientLike | null = null;

function getSupabaseClient(): SupabaseClientLike | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedSupabaseClient) return cachedSupabaseClient;
  if (typeof window === 'undefined' || !window.supabase?.createClient) return null;
  cachedSupabaseClient = window.supabase.createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim());
  return cachedSupabaseClient;
}

function isEmptyDataObject(val: unknown): boolean {
  if (val === null || val === undefined) return true;
  if (typeof val !== 'object' || Array.isArray(val)) return true;
  return Object.keys(val as Record<string, unknown>).length === 0;
}

function normalizeBoutiqueState(raw: unknown): BoutiqueState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return DEFAULT_STATE;
  }
  const parsed = raw as Partial<BoutiqueState>;
  const settings: StoreSettings = {
    ...DEFAULT_STATE.settings,
    ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
  };
  const categories =
    Array.isArray(parsed.categories) && parsed.categories.length > 0
      ? parsed.categories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
      : DEFAULT_STATE.categories;
  const suits = Array.isArray(parsed.suits)
    ? parsed.suits.filter(
        (s): s is SuitItem =>
          Boolean(s) && typeof s.id === 'string' && typeof s.name === 'string',
      )
    : DEFAULT_STATE.suits;

  return { settings, categories, suits };
}

async function saveStoreDataToSupabase(state: BoutiqueState): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      error: isSupabaseConfigured()
        ? 'Supabase client library failed to load. Please refresh the page.'
        : 'Supabase Project URL is not configured yet. Replace YAHAN_APNA_PROJECT_URL_PASTE_KAREIN with your Supabase URL.',
    };
  }
  try {
    const { error } = await client
      .from(STORE_TABLE)
      .upsert({ id: STORE_ROW_ID, data: state });
    if (error) {
      return { ok: false, error: `Supabase error: ${error.message}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error while saving to Supabase.',
    };
  }
}

async function fetchStoreDataFromSupabase(): Promise<{
  state: BoutiqueState;
  error?: string;
  seeded?: boolean;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      state: DEFAULT_STATE,
      error: isSupabaseConfigured()
        ? 'Supabase client failed to initialize.'
        : undefined,
    };
  }

  try {
    const { data: row, error } = await client
      .from(STORE_TABLE)
      .select('data')
      .eq('id', STORE_ROW_ID)
      .maybeSingle();

    if (error) {
      return { state: DEFAULT_STATE, error: `Could not load live store data: ${error.message}` };
    }

    const rawData = row?.data;
    if (!row || isEmptyDataObject(rawData)) {
      const seedResult = await saveStoreDataToSupabase(DEFAULT_STATE);
      return {
        state: DEFAULT_STATE,
        seeded: seedResult.ok,
        error: seedResult.ok ? undefined : seedResult.error,
      };
    }

    return { state: normalizeBoutiqueState(rawData) };
  } catch (err) {
    return {
      state: DEFAULT_STATE,
      error: err instanceof Error ? err.message : 'Network error while loading from Supabase.',
    };
  }
}

async function compressImageFile(file: File, maxWidth = 600, quality = 0.7): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Invalid image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unable to process this image.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = '#FFFDF9';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

// ---------------------------------------------------------------------------
// Reusable UI Components
// ---------------------------------------------------------------------------

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.82 14.01c-.24.68-1.41 1.31-1.94 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-2.99 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.41-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.36 1.45.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}

function BoutiqueImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  label,
}: {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F1E7] via-[#EFE5D7] to-[#E6D6C3] text-[#6D1B2B]/70 px-6 text-center ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full border border-[#D4AF37]/50 flex items-center justify-center mb-3">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <span className="font-display text-lg font-semibold text-[#6D1B2B] line-clamp-2">
          {label || alt}
        </span>
        <span className="text-xs text-[#665658] mt-1">Photo unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div
      className="fixed bottom-5 right-5 left-5 sm:left-auto sm:w-96 z-50 transition-all duration-200"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-start gap-3 px-4 py-3.5 rounded-lg shadow-lg border text-sm font-medium ${
          isError
            ? 'bg-[#FFF5F5] border-[#DC2626]/30 text-[#991B1B]'
            : 'bg-[#1F1718] border-[#D4AF37]/40 text-[#FFFDF9]'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
        ) : (
          <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#D4AF37]" />
        )}
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="opacity-70 hover:opacity-100 transition-opacity p-0.5"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Image Input Control (Upload + Compress OR URL Paste)
// ---------------------------------------------------------------------------

function DualImageInput({
  label,
  value,
  onChange,
  previewAspect = 'aspect-[3/4]',
  onError,
  onResetDefault,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  previewAspect?: string;
  onError: (msg: string) => void;
  onResetDefault?: () => void;
}) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to load image.');
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-[#1F1718]">{label}</label>
        <div className="inline-flex items-center rounded-md border border-[#E6DBD0] bg-[#F7F1E7] p-0.5">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              mode === 'upload'
                ? 'bg-[#6D1B2B] text-[#FFFDF9]'
                : 'text-[#665658] hover:text-[#1F1718]'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              mode === 'url'
                ? 'bg-[#6D1B2B] text-[#FFFDF9]'
                : 'text-[#665658] hover:text-[#1F1718]'
            }`}
          >
            Image URL
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 items-start">
        <div
          className={`w-28 sm:w-full ${previewAspect} rounded-lg overflow-hidden border border-[#E6DBD0] bg-[#F7F1E7] shrink-0`}
        >
          {value ? (
            <BoutiqueImage
              src={value}
              alt="Preview"
              className="w-full h-full object-cover object-top"
              containerClassName="w-full h-full"
              label="Preview"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#665658] p-2 text-center">
              <ImageIcon className="w-6 h-6 mb-1 opacity-60" />
              <span className="text-[11px]">No photo</span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 w-full">
          {mode === 'upload' ? (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                id={`file-input-${label.replace(/\s+/g, '-').toLowerCase()}`}
              />
              <button
                type="button"
                disabled={processing}
                onClick={() => fileRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-[#6D1B2B]/40 bg-[#FFFDF9] text-sm font-medium text-[#6D1B2B] hover:bg-[#F7F1E7] hover:border-[#6D1B2B] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {processing ? 'Compressing photo...' : 'Choose photo from Phone or PC'}
              </button>
              <p className="text-xs text-[#665658] mt-1.5">
                Automatically compressed (max 600px, JPEG 70%) for fast live loading.
              </p>
            </div>
          ) : (
            <div>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-[#665658] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={value.startsWith('data:') ? '' : value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="https://example.com/suit-photo.jpg"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm text-[#1F1718] focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                />
              </div>
              <p className="text-xs text-[#665658] mt-1.5">
                Paste a direct public link to any suit image.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-xs font-medium text-[#9B2226] hover:underline cursor-pointer"
              >
                Remove photo
              </button>
            )}
            {onResetDefault && (
              <button
                type="button"
                onClick={onResetDefault}
                className="text-xs font-medium text-[#6D1B2B] hover:underline cursor-pointer"
              >
                Restore default banner photo
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Application
// ---------------------------------------------------------------------------

export default function App() {
  const [state, setState] = useState<BoutiqueState>(DEFAULT_STATE);
  const [isLoadingStore, setIsLoadingStore] = useState<boolean>(() => isSupabaseConfigured());
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [supabaseLoadError, setSupabaseLoadError] = useState<string | null>(null);
  const [view, setView] = useState<'storefront' | 'admin'>('storefront');
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Storefront UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSuit, setActiveSuit] = useState<SuitItem | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Admin Login states
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Admin Dashboard states
  const [adminTab, setAdminTab] = useState<'suits' | 'settings' | 'categories'>('suits');
  const [adminSuitSearch, setAdminSuitSearch] = useState('');
  const [editingSuitId, setEditingSuitId] = useState<string | null>(null);
  const [confirmDeleteSuitId, setConfirmDeleteSuitId] = useState<string | null>(null);
  const [confirmDeleteCategory, setConfirmDeleteCategory] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Suit form draft
  const [suitDraft, setSuitDraft] = useState<Omit<SuitItem, 'id'>>({
    name: '',
    price: 0,
    category: state.categories[0] || 'Party Wear',
    fabric: '',
    description: '',
    stock: 'In Stock',
    image: '',
  });
  const [suitPriceText, setSuitPriceText] = useState('');

  // Store settings draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(state.settings);

  // Category input
  const [newCategoryName, setNewCategoryName] = useState('');

  const toastTimerRef = useRef<number | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);
  const suitFormRef = useRef<HTMLFormElement | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync browser document title with store name
  useEffect(() => {
    document.title = `${state.settings.storeName} — ${state.settings.address}`;
  }, [state.settings.storeName, state.settings.address]);

  // Keep settings draft aligned when opening settings or resetting
  useEffect(() => {
    setSettingsDraft(state.settings);
  }, [state.settings]);

  // Keep selected category valid if admin removes it
  useEffect(() => {
    if (selectedCategory !== 'All' && !state.categories.includes(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [state.categories, selectedCategory]);

  // Close Product Detail Modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeSuit) setActiveSuit(null);
        if (showResetConfirm) setShowResetConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSuit, showResetConfirm]);

  // Load live store data from Supabase on startup
  useEffect(() => {
    let active = true;
    const loadFromSupabase = async () => {
      if (!isSupabaseConfigured()) {
        setIsLoadingStore(false);
        return;
      }
      setIsLoadingStore(true);
      const result = await fetchStoreDataFromSupabase();
      if (!active) return;
      setState(result.state);
      if (result.error) {
        setSupabaseLoadError(result.error);
      } else {
        setSupabaseLoadError(null);
      }
      setIsLoadingStore(false);
    };
    void loadFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  const commitState = async (next: BoutiqueState): Promise<boolean> => {
    if (!isSupabaseConfigured()) {
      setState(next);
      showToast(
        'Updated locally. Paste your Supabase Project URL to save live for all customers.',
        'error',
      );
      return true;
    }

    setIsSaving(true);
    const saved = await saveStoreDataToSupabase(next);
    setIsSaving(false);

    if (!saved.ok) {
      showToast(saved.error || 'Could not save changes to Supabase.', 'error');
      return false;
    }
    setState(next);
    setSupabaseLoadError(null);
    showToast('Saved Live for All Customers!', 'success');
    return true;
  };

  // Filtered storefront suits
  const filteredSuits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.suits.filter((suit) => {
      const matchesCategory = selectedCategory === 'All' || suit.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        suit.name.toLowerCase().includes(q) ||
        suit.fabric.toLowerCase().includes(q) ||
        suit.category.toLowerCase().includes(q) ||
        suit.description.toLowerCase().includes(q)
      );
    });
  }, [state.suits, selectedCategory, searchQuery]);

  // Filtered admin suits
  const adminFilteredSuits = useMemo(() => {
    const q = adminSuitSearch.trim().toLowerCase();
    if (!q) return state.suits;
    return state.suits.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.fabric.toLowerCase().includes(q),
    );
  }, [state.suits, adminSuitSearch]);

  const inStockCount = useMemo(
    () => state.suits.filter((s) => s.stock === 'In Stock').length,
    [state.suits],
  );
  const outOfStockCount = state.suits.length - inStockCount;

  // Navigation helpers
  const scrollToCatalog = () => {
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAdmin = () => {
    setLoginError('');
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToStorefront = () => {
    setView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const u = loginUser.trim();
    const p = loginPass.trim();
    if (u === 'DANISH' && p === '1234') {
      setIsAdminAuthed(true);
      setLoginError('');
      setLoginPass('');
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // ignore storage errors
      }
      showToast('Signed in to Admin Panel.');
    } else {
      setLoginError('Invalid username or password. Please check your credentials and try again.');
    }
  };

  const handleLogout = () => {
    setIsAdminAuthed(false);
    setLoginUser('');
    setLoginPass('');
    setLoginError('');
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
    setView('storefront');
    showToast('Signed out of Admin Panel.');
  };

  // Suit CRUD
  const resetSuitForm = () => {
    setEditingSuitId(null);
    setSuitDraft({
      name: '',
      price: 0,
      category: state.categories[0] || 'Party Wear',
      fabric: '',
      description: '',
      stock: 'In Stock',
      image: '',
    });
    setSuitPriceText('');
  };

  const handleSaveSuit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = suitDraft.name.trim();
    const numericPrice = Number(suitPriceText.replace(/,/g, '').trim());

    if (!trimmedName) {
      showToast('Please enter a suit name.', 'error');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast('Please enter a valid price in ₹.', 'error');
      return;
    }

    const suitRecord: SuitItem = {
      id: editingSuitId || `suit-${Date.now()}`,
      name: trimmedName,
      price: Math.round(numericPrice),
      category: suitDraft.category || state.categories[0] || 'General',
      fabric: suitDraft.fabric.trim() || 'Premium Ethnic Fabric',
      description:
        suitDraft.description.trim() ||
        'Curated ladies’ suit available at our Azmi Market boutique. Contact us on WhatsApp for fabric details and availability.',
      stock: suitDraft.stock,
      image: suitDraft.image.trim(),
    };

    const nextSuits = editingSuitId
      ? state.suits.map((s) => (s.id === editingSuitId ? suitRecord : s))
      : [suitRecord, ...state.suits];

    const ok = await commitState({ ...state, suits: nextSuits });
    if (ok) {
      resetSuitForm();
    }
  };

  const handleStartEditSuit = (suit: SuitItem) => {
    setEditingSuitId(suit.id);
    setSuitDraft({
      name: suit.name,
      price: suit.price,
      category: suit.category,
      fabric: suit.fabric,
      description: suit.description,
      stock: suit.stock,
      image: suit.image,
    });
    setSuitPriceText(String(suit.price));
    setAdminTab('suits');
    setTimeout(() => {
      suitFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleDeleteSuit = async (id: string) => {
    const nextSuits = state.suits.filter((s) => s.id !== id);
    const ok = await commitState({ ...state, suits: nextSuits });
    if (ok) {
      setConfirmDeleteSuitId(null);
      if (editingSuitId === id) resetSuitForm();
      if (activeSuit?.id === id) setActiveSuit(null);
    }
  };

  const handleToggleSuitStock = async (suit: SuitItem) => {
    const nextStock: SuitItem['stock'] = suit.stock === 'In Stock' ? 'Out of Stock' : 'In Stock';
    const nextSuits = state.suits.map((s) => (s.id === suit.id ? { ...s, stock: nextStock } : s));
    await commitState({ ...state, suits: nextSuits });
  };

  // Store Settings save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = settingsDraft.storeName.trim();
    const trimmedAddress = settingsDraft.address.trim();
    const cleanPhone = sanitizeWhatsappNumber(settingsDraft.whatsappNumber);

    if (!trimmedName) {
      showToast('Store name cannot be empty.', 'error');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast('Please enter a valid WhatsApp number with country code (e.g. 917985606830).', 'error');
      return;
    }

    await commitState({
      ...state,
      settings: {
        ...settingsDraft,
        storeName: trimmedName,
        address: trimmedAddress || 'AZMI MARKET',
        whatsappNumber: cleanPhone,
        heroTitle: settingsDraft.heroTitle.trim() || DEFAULT_STATE.settings.heroTitle,
        heroSubtitle: settingsDraft.heroSubtitle.trim() || DEFAULT_STATE.settings.heroSubtitle,
        heroImage: settingsDraft.heroImage.trim() || DEFAULT_HERO_PRIMARY,
      },
    });
  };

  // Categories CRUD
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) {
      showToast('Enter a category name.', 'error');
      return;
    }
    const exists = state.categories.some((c) => c.toLowerCase() === cleaned.toLowerCase());
    if (exists) {
      showToast(`"${cleaned}" already exists.`, 'error');
      return;
    }
    const ok = await commitState({ ...state, categories: [...state.categories, cleaned] });
    if (ok) setNewCategoryName('');
  };

  const handleDeleteCategory = async (cat: string) => {
    if (state.categories.length <= 1) {
      showToast('At least one category must remain.', 'error');
      return;
    }
    const nextCats = state.categories.filter((c) => c !== cat);
    const fallbackCat = nextCats[0];
    const nextSuits = state.suits.map((s) =>
      s.category === cat ? { ...s, category: fallbackCat } : s,
    );
    const ok = await commitState({ ...state, categories: nextCats, suits: nextSuits });
    if (ok) {
      setConfirmDeleteCategory(null);
      if (suitDraft.category === cat) {
        setSuitDraft((prev) => ({ ...prev, category: fallbackCat }));
      }
    }
  };

  // Reset to Default
  const handleConfirmResetAll = async () => {
    const ok = await commitState(DEFAULT_STATE);
    if (ok) {
      setShowResetConfirm(false);
      resetSuitForm();
      setSelectedCategory('All');
      setSearchQuery('');
    }
  };

  const usingCustomHero =
    Boolean(state.settings.heroImage) && state.settings.heroImage !== DEFAULT_HERO_PRIMARY;

  // -------------------------------------------------------------------------
  // Render: Admin View
  // -------------------------------------------------------------------------
  if (view === 'admin') {
    if (!isAdminAuthed) {
      return (
        <div className="min-h-screen bg-[#FFFDF9] flex flex-col justify-between px-4 py-8">
          <div className="max-w-6xl w-full mx-auto">
            <button
              type="button"
              onClick={backToStorefront}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D1B2B] hover:text-[#4A101B] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Storefront
            </button>
          </div>

          <div className="w-full max-w-md mx-auto my-8 bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(109,27,43,0.08)]">
            <div className="text-center mb-7">
              <div className="w-12 h-12 rounded-full bg-[#6D1B2B] text-[#D4AF37] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#866814] font-semibold">
                {state.settings.storeName}
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#1F1718] mt-1">
                Admin Panel Login
              </h1>
              <p className="text-sm text-[#665658] mt-2">
                Sign in to manage suits, categories, prices, and store settings.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FFF5F5] border border-[#DC2626]/30 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-sm font-medium text-[#1F1718] mb-1.5"
                >
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={loginUser}
                  onChange={(e) => {
                    setLoginUser(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter username"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm text-[#1F1718] focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#1F1718] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPass}
                    onChange={(e) => {
                      setLoginPass(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm text-[#1F1718] focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#665658] hover:text-[#1F1718] cursor-pointer"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg bg-[#6D1B2B] hover:bg-[#4A101B] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-[#665658]">
            {state.settings.storeName} · {state.settings.address}
          </p>

          <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        </div>
      );
    }

    // Authenticated Admin Dashboard
    return (
      <div className="min-h-screen bg-[#F7F1E7] text-[#1F1718] flex flex-col">
        {/* Admin Top Header */}
        <header className="sticky top-0 z-30 bg-[#4A101B] text-[#FFFDF9] border-b border-[#D4AF37]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-[#FFFDF9] truncate">
                {state.settings.storeName}
              </span>
              <span className="hidden sm:inline text-[#D4AF37]/60">|</span>
              <span className="hidden sm:inline text-xs text-[#F7F1E7]/85 whitespace-nowrap">
                Admin Dashboard
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={backToStorefront}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/20 text-[#FFFDF9] transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Store</span>
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/20 text-[#FFFDF9] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Reset Default</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#c19d2b] text-[#1F1718] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 space-y-6">
          {/* Supabase Connection Notice (only when placeholder URL or fetch error) */}
          {!isSupabaseConfigured() && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3.5 rounded-lg bg-[#FFF8E6] border border-[#D4AF37]/60 text-sm text-[#5C4408]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#866814]" />
              <span>
                Replace <code className="font-semibold">YAHAN_APNA_PROJECT_URL_PASTE_KAREIN</code>{' '}
                in <code className="font-semibold">src/App.tsx</code> with your Supabase Project
                URL to sync changes live to <code className="font-semibold">store_data</code> (id =
                1) for all customers.
              </span>
            </div>
          )}

          {supabaseLoadError && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3.5 rounded-lg bg-[#FFF5F5] border border-[#DC2626]/30 text-sm text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <span>{supabaseLoadError}</span>
            </div>
          )}

          {/* Quick Inventory Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-lg px-4 py-4">
              <p className="text-xs text-[#665658] font-medium">Total Suits</p>
              <p className="text-2xl font-semibold text-[#1F1718] tabular-nums mt-1">
                {state.suits.length}
              </p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-lg px-4 py-4">
              <p className="text-xs text-[#665658] font-medium">In Stock</p>
              <p className="text-2xl font-semibold text-[#146C43] tabular-nums mt-1">
                {inStockCount}
              </p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-lg px-4 py-4">
              <p className="text-xs text-[#665658] font-medium">Out of Stock</p>
              <p className="text-2xl font-semibold text-[#9B2226] tabular-nums mt-1">
                {outOfStockCount}
              </p>
            </div>
            <div className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-lg px-4 py-4">
              <p className="text-xs text-[#665658] font-medium">Categories</p>
              <p className="text-2xl font-semibold text-[#6D1B2B] tabular-nums mt-1">
                {state.categories.length}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E6DBD0] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setAdminTab('suits')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminTab === 'suits'
                  ? 'border-[#6D1B2B] text-[#6D1B2B]'
                  : 'border-transparent text-[#665658] hover:text-[#1F1718]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Suits Catalog
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('settings')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminTab === 'settings'
                  ? 'border-[#6D1B2B] text-[#6D1B2B]'
                  : 'border-transparent text-[#665658] hover:text-[#1F1718]'
              }`}
            >
              <Settings className="w-4 h-4" />
              Shop Details & Banner
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('categories')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminTab === 'categories'
                  ? 'border-[#6D1B2B] text-[#6D1B2B]'
                  : 'border-transparent text-[#665658] hover:text-[#1F1718]'
              }`}
            >
              <Tag className="w-4 h-4" />
              Categories
            </button>
          </div>

          {/* Tab 1: Suits Inventory */}
          {adminTab === 'suits' && (
            <div className="grid grid-cols-1 lg:grid-cols-[430px_1fr] gap-6 items-start">
              {/* Add / Edit Suit Form */}
              <form
                ref={suitFormRef}
                onSubmit={handleSaveSuit}
                className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6DBD0]">
                  <h2 className="font-display text-2xl font-semibold text-[#1F1718]">
                    {editingSuitId ? 'Edit Suit' : 'Add New Suit'}
                  </h2>
                  {editingSuitId && (
                    <button
                      type="button"
                      onClick={resetSuitForm}
                      className="text-xs font-medium text-[#6D1B2B] hover:underline cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="suit-name"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Suit Name *
                  </label>
                  <input
                    id="suit-name"
                    type="text"
                    value={suitDraft.name}
                    onChange={(e) => setSuitDraft((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Emerald Banarasi Silk Suit"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="suit-price"
                      className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                    >
                      Price ({state.settings.currency}) *
                    </label>
                    <input
                      id="suit-price"
                      type="number"
                      min="1"
                      step="1"
                      value={suitPriceText}
                      onChange={(e) => setSuitPriceText(e.target.value)}
                      placeholder="2450"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="suit-stock"
                      className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                    >
                      Stock Status
                    </label>
                    <select
                      id="suit-stock"
                      value={suitDraft.stock}
                      onChange={(e) =>
                        setSuitDraft((p) => ({
                          ...p,
                          stock: e.target.value as 'In Stock' | 'Out of Stock',
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="suit-category"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="suit-category"
                    value={suitDraft.category}
                    onChange={(e) => setSuitDraft((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  >
                    {state.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="suit-fabric"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Fabric / Work Summary
                  </label>
                  <input
                    id="suit-fabric"
                    type="text"
                    value={suitDraft.fabric}
                    onChange={(e) => setSuitDraft((p) => ({ ...p, fabric: e.target.value }))}
                    placeholder="e.g. Pure Georgette · Hand Zari Embroidery"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="suit-description"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Full Product Details
                  </label>
                  <textarea
                    id="suit-description"
                    rows={3}
                    value={suitDraft.description}
                    onChange={(e) => setSuitDraft((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Describe top, bottom, dupatta fabric, embroidery, and occasion..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  />
                </div>

                <DualImageInput
                  label="Suit Photo"
                  value={suitDraft.image}
                  onChange={(url) => setSuitDraft((p) => ({ ...p, image: url }))}
                  onError={(msg) => showToast(msg, 'error')}
                />

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#6D1B2B] hover:bg-[#4A101B] text-[#FFFDF9] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving Live...
                    </>
                  ) : editingSuitId ? (
                    <>
                      <Check className="w-4 h-4" />
                      Save Suit Changes
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add Suit to Store
                    </>
                  )}
                </button>
              </form>

              {/* Suits List */}
              <div className="bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-[#E6DBD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#1F1718]">
                      Inventory ({state.suits.length})
                    </h2>
                    <p className="text-xs text-[#665658] mt-0.5">
                      Changes save live to Supabase for all customers.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#665658] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={adminSuitSearch}
                      onChange={(e) => setAdminSuitSearch(e.target.value)}
                      placeholder="Filter inventory..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    />
                  </div>
                </div>

                {adminFilteredSuits.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#665658]">
                    No suits match your filter.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E6DBD0]">
                    {adminFilteredSuits.map((suit) => (
                      <div
                        key={suit.id}
                        className={`p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${
                          editingSuitId === suit.id ? 'bg-[#F7F1E7]/80' : 'hover:bg-[#FFFDF9]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          <div className="w-16 h-20 rounded-md overflow-hidden border border-[#E6DBD0] bg-[#F7F1E7] shrink-0">
                            <BoutiqueImage
                              src={suit.image}
                              alt={suit.name}
                              className="w-full h-full object-cover object-top"
                              containerClassName="w-full h-full text-[10px]"
                              label=""
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-[#866814] font-medium truncate">
                              {suit.category}
                            </p>
                            <h3 className="text-sm font-semibold text-[#1F1718] truncate mt-0.5">
                              {suit.name}
                            </h3>
                            <p className="text-xs text-[#665658] truncate mt-0.5">
                              {suit.fabric}
                            </p>
                            <div className="flex items-center gap-3 mt-1.5">
                              <span className="text-sm font-bold text-[#1F1718] tabular-nums">
                                {formatPriceINR(suit.price, state.settings.currency)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleSuitStock(suit)}
                                className={`text-xs font-medium underline underline-offset-2 cursor-pointer ${
                                  suit.stock === 'In Stock' ? 'text-[#146C43]' : 'text-[#9B2226]'
                                }`}
                                title="Click to toggle stock status"
                              >
                                {suit.stock}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 justify-end">
                          <button
                            type="button"
                            onClick={() => handleStartEditSuit(suit)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] hover:border-[#6D1B2B] text-xs font-medium text-[#1F1718] hover:text-[#6D1B2B] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          {confirmDeleteSuitId === suit.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteSuit(suit.id)}
                                className="px-3 py-2 rounded-lg bg-[#9B2226] hover:bg-[#7A191C] text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSuitId(null)}
                                className="px-2.5 py-2 rounded-lg border border-[#E6DBD0] text-xs text-[#665658] hover:text-[#1F1718] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSuitId(suit.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] hover:border-[#9B2226] text-xs font-medium text-[#9B2226] hover:bg-[#FFF5F5] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Shop Details & Banner */}
          {adminTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-3xl bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl p-5 sm:p-8 space-y-6"
            >
              <div className="pb-4 border-b border-[#E6DBD0]">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1718]">
                  Shop Details & Hero Banner
                </h2>
                <p className="text-sm text-[#665658] mt-1">
                  Updates apply immediately to the customer storefront header, banner, WhatsApp
                  order messages, and footer.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="store-name"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Store Name *
                  </label>
                  <input
                    id="store-name"
                    type="text"
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, storeName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="store-address"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Store Address *
                  </label>
                  <input
                    id="store-address"
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, address: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="store-whatsapp"
                  className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                >
                  WhatsApp Order Number (with country code, no spaces) *
                </label>
                <input
                  id="store-whatsapp"
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, whatsappNumber: e.target.value }))
                  }
                  placeholder="917985606830"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  required
                />
                <p className="text-xs text-[#665658] mt-1.5">
                  Displayed to customers as:{' '}
                  <strong className="text-[#1F1718] tabular-nums">
                    {formatPhoneDisplay(settingsDraft.whatsappNumber)}
                  </strong>
                </p>
              </div>

              <div className="pt-4 border-t border-[#E6DBD0] space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#1F1718]">
                  Hero Banner Content
                </h3>

                <div>
                  <label
                    htmlFor="hero-title"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Banner Title
                  </label>
                  <input
                    id="hero-title"
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroTitle: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-subtitle"
                    className="block text-sm font-semibold text-[#1F1718] mb-1.5"
                  >
                    Banner Subtitle
                  </label>
                  <textarea
                    id="hero-subtitle"
                    rows={3}
                    value={settingsDraft.heroSubtitle}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroSubtitle: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                  />
                </div>

                <DualImageInput
                  label="Hero Banner Photo"
                  value={settingsDraft.heroImage}
                  onChange={(url) => setSettingsDraft((p) => ({ ...p, heroImage: url }))}
                  previewAspect="aspect-[3/4]"
                  onError={(msg) => showToast(msg, 'error')}
                  onResetDefault={() =>
                    setSettingsDraft((p) => ({ ...p, heroImage: DEFAULT_HERO_PRIMARY }))
                  }
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#6D1B2B] hover:bg-[#4A101B] text-[#FFFDF9] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving Live...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save Store Settings
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setSettingsDraft(state.settings)}
                  className="px-4 py-3 rounded-lg border border-[#E6DBD0] text-sm font-medium text-[#665658] hover:text-[#1F1718] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Discard Changes
                </button>
              </div>
            </form>
          )}

          {/* Tab 3: Categories */}
          {adminTab === 'categories' && (
            <div className="max-w-2xl bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl p-5 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-[#E6DBD0]">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1718]">
                  Manage Categories
                </h2>
                <p className="text-sm text-[#665658] mt-1">
                  Categories added or removed here automatically update the filter bar on the
                  storefront.
                </p>
              </div>

              <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name (e.g. Festive Anarkali)"
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E6DBD0] bg-[#FFFDF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D1B2B]/25 focus:border-[#6D1B2B]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D1B2B] hover:bg-[#4A101B] text-[#FFFDF9] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Category
                </button>
              </form>

              <div className="divide-y divide-[#E6DBD0] border border-[#E6DBD0] rounded-lg overflow-hidden">
                {state.categories.map((cat) => {
                  const count = state.suits.filter((s) => s.category === cat).length;
                  return (
                    <div
                      key={cat}
                      className="px-4 py-3.5 flex items-center justify-between gap-4 bg-[#FFFDF9]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1F1718] truncate">{cat}</p>
                        <p className="text-xs text-[#665658] tabular-nums">
                          {count} {count === 1 ? 'suit' : 'suits'} assigned
                        </p>
                      </div>

                      {confirmDeleteCategory === cat ? (
                        <div className="inline-flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="px-3 py-1.5 rounded-md bg-[#9B2226] text-white text-xs font-semibold hover:bg-[#7A191C] cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCategory(null)}
                            className="px-2.5 py-1.5 rounded-md border border-[#E6DBD0] text-xs text-[#665658] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCategory(cat)}
                          disabled={state.categories.length <= 1}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E6DBD0] text-xs font-medium text-[#9B2226] hover:bg-[#FFF5F5] hover:border-[#9B2226] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* Inline Reset Confirmation Modal */}
        {showResetConfirm && (
          <div
            className="fixed inset-0 z-50 bg-[#1F1718]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setShowResetConfirm(false)}
          >
            <div
              className="w-full max-w-md bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-dialog-title"
            >
              <h3
                id="reset-dialog-title"
                className="font-display text-2xl font-semibold text-[#1F1718]"
              >
                Reset Store to Default?
              </h3>
              <p className="text-sm text-[#665658] leading-relaxed">
                This will restore the original 6 sample suits, default categories, and{' '}
                {DEFAULT_STATE.settings.storeName} settings. Any custom edits you saved will be
                replaced.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2.5 rounded-lg border border-[#E6DBD0] text-sm font-medium text-[#1F1718] hover:bg-[#F7F1E7] disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleConfirmResetAll}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9B2226] hover:bg-[#7A191C] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? 'Resetting...' : 'Yes, Reset All'}
                </button>
              </div>
            </div>
          </div>
        )}

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Render: Customer Storefront View
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1F1718] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E6DBD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand & Address */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#6D1B2B] whitespace-nowrap truncate max-w-[210px] sm:max-w-none cursor-pointer"
            >
              {state.settings.storeName}
            </button>
            <span className="hidden lg:inline-block h-4 w-px bg-[#D4AF37]/60" aria-hidden="true" />
            <span className="hidden lg:inline-flex items-center gap-1 text-xs font-medium tracking-[0.14em] uppercase text-[#866814] whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5" />
              {state.settings.address}
            </span>
          </div>

          {/* Zone 2: Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#665658] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search suit name or fabric..."
                aria-label="Search suits by name or fabric"
                className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E6DBD0] bg-[#F7F1E7]/70 text-sm text-[#1F1718] placeholder:text-[#665658]/80 focus:outline-none focus:bg-[#FFFDF9] focus:border-[#6D1B2B] focus:ring-2 focus:ring-[#6D1B2B]/15 transition-colors"
              />
            </div>
          </div>

          {/* Zone 3: Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E6DBD0] text-[#1F1718] hover:border-[#6D1B2B] transition-colors cursor-pointer"
              aria-label="Toggle search"
            >
              {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
            <a
              href={buildWhatsAppContactUrl(state.settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-10 px-3 sm:px-4 rounded-full bg-[#1FA855] hover:bg-[#178A44] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              aria-label={`Contact ${state.settings.storeName} on WhatsApp`}
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Mobile Search Bar Drawer */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 pt-1 border-t border-[#E6DBD0]/60 bg-[#FFFDF9]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#665658] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search suit name or fabric..."
                aria-label="Search suits by name or fabric"
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#E6DBD0] bg-[#F7F1E7]/70 text-sm text-[#1F1718] focus:outline-none focus:bg-[#FFFDF9] focus:border-[#6D1B2B]"
              />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-[#6D1B2B] text-[#FFFDF9] overflow-hidden border-b-2 border-[#D4AF37]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 text-xs tracking-[0.22em] uppercase text-[#EED584] font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{state.settings.address}</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.08] tracking-tight text-[#FFFDF9] text-balance">
                  {state.settings.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-[#F7F1E7]/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {state.settings.heroSubtitle}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#c29d2c] text-[#1F1718] text-sm font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Explore Suits
                  </button>
                  <a
                    href={buildWhatsAppContactUrl(state.settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[#FFFDF9]/35 hover:border-[#D4AF37] hover:bg-[#FFFDF9]/10 text-[#FFFDF9] text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#6EE79D]" />
                    <span>{formatPhoneDisplay(state.settings.whatsappNumber)}</span>
                  </a>
                </div>
              </div>

              {/* Right Arched Boutique Lookbook Showcase */}
              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                {usingCustomHero ? (
                  <div className="relative w-full max-w-md aspect-[4/5] sm:aspect-[3/4] rounded-t-[200px] rounded-b-xl overflow-hidden border border-[#D4AF37]/60 shadow-2xl bg-[#4A101B]">
                    <BoutiqueImage
                      src={state.settings.heroImage}
                      alt={state.settings.heroTitle}
                      className="w-full h-full object-cover object-top"
                      containerClassName="w-full h-full"
                      label={state.settings.storeName}
                    />
                  </div>
                ) : (
                  <div className="relative w-full max-w-lg grid grid-cols-12 gap-4 items-end">
                    <div className="col-span-7 aspect-[3/4] rounded-t-[160px] rounded-b-lg overflow-hidden border border-[#D4AF37]/65 shadow-2xl bg-[#4A101B]">
                      <BoutiqueImage
                        src={DEFAULT_HERO_PRIMARY}
                        alt="Velvet bridal heavy work suit"
                        className="w-full h-full object-cover object-top"
                        containerClassName="w-full h-full"
                        label="Bridal Velvet"
                      />
                    </div>
                    <div className="col-span-5 aspect-[3/4] mb-6 rounded-t-[120px] rounded-b-lg overflow-hidden border border-[#D4AF37]/45 shadow-xl bg-[#4A101B]">
                      <BoutiqueImage
                        src={DEFAULT_HERO_SECONDARY}
                        alt="Royal maroon Banarasi silk suit"
                        className="w-full h-full object-cover object-top"
                        containerClassName="w-full h-full"
                        label="Banarasi Silk"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section
          ref={catalogSectionRef}
          id="collection"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
        >
          {/* Section Heading + Filter Pills */}
          <div className="space-y-6 mb-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DBD0] pb-5">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#866814] font-semibold">
                  Featured Collection
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1718] mt-1">
                  Ladies&apos; Ethnic Suits
                </h2>
              </div>
              <p className="text-sm text-[#665658] tabular-nums">
                Showing {filteredSuits.length} of {state.suits.length}{' '}
                {state.suits.length === 1 ? 'design' : 'designs'}
              </p>
            </div>

            {/* Category Filter Pills */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              role="tablist"
              aria-label="Filter suits by category"
            >
              {['All', ...state.categories].map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-[#6D1B2B] text-[#FFFDF9] border-[#6D1B2B]'
                        : 'bg-[#FFFDF9] text-[#1F1718] border-[#E6DBD0] hover:border-[#6D1B2B]/50 hover:text-[#6D1B2B]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid */}
          {isLoadingStore ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#6D1B2B]">
              <Loader2 className="w-7 h-7 animate-spin" />
              <p className="text-sm font-medium text-[#665658]">Loading latest collection...</p>
            </div>
          ) : filteredSuits.length === 0 ? (
            <div className="py-16 px-4 text-center border border-dashed border-[#E6DBD0] rounded-xl bg-[#F7F1E7]/50">
              <p className="font-display text-2xl font-semibold text-[#1F1718]">
                No suits found
              </p>
              <p className="text-sm text-[#665658] mt-2">
                Try another search term or switch back to all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#6D1B2B] hover:bg-[#4A101B] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Show All Suits
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredSuits.map((suit) => {
                const inStock = suit.stock === 'In Stock';
                return (
                  <article
                    key={suit.id}
                    className="group bg-[#FFFDF9] border border-[#E6DBD0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(31,23,24,0.07)]"
                  >
                    {/* Image Button */}
                    <button
                      type="button"
                      onClick={() => setActiveSuit(suit)}
                      className="relative w-full aspect-[3/4] overflow-hidden bg-[#F7F1E7] block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D1B2B]"
                      aria-label={`View details for ${suit.name}`}
                    >
                      <BoutiqueImage
                        src={suit.image}
                        alt={suit.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                        containerClassName="w-full h-full"
                        label={suit.name}
                      />
                    </button>

                    {/* Card Details */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs mb-2">
                        <span className="font-medium tracking-wider uppercase text-[#866814] truncate">
                          {suit.category}
                        </span>
                        <span
                          className={`font-semibold whitespace-nowrap shrink-0 ${
                            inStock ? 'text-[#146C43]' : 'text-[#9B2226]'
                          }`}
                        >
                          {suit.stock}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveSuit(suit)}
                        className="text-left cursor-pointer group/title"
                      >
                        <h3 className="font-display text-2xl font-semibold text-[#1F1718] leading-snug group-hover/title:text-[#6D1B2B] transition-colors">
                          {suit.name}
                        </h3>
                      </button>

                      <p className="text-sm text-[#665658] mt-1.5 line-clamp-2 leading-relaxed">
                        {suit.fabric}
                      </p>

                      {/* Bottom Baseline Row */}
                      <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#E6DBD0]/70">
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-[#665658]">
                            Price
                          </p>
                          <p className="text-xl font-bold text-[#1F1718] tabular-nums leading-tight">
                            {formatPriceINR(suit.price, state.settings.currency)}
                          </p>
                        </div>

                        <a
                          href={buildWhatsAppOrderUrl(state.settings, suit)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1FA855] hover:bg-[#178A44] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <WhatsAppIcon className="w-4 h-4 shrink-0" />
                          <span>Order on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Quiet Boutique Service Strip */}
        <section className="border-t border-[#E6DBD0] bg-[#F7F1E7]/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-[#E6DBD0]">
              <div className="pt-0 md:pr-8">
                <p className="font-display text-xl font-semibold text-[#6D1B2B]">
                  Visit Our Boutique
                </p>
                <p className="text-sm text-[#665658] mt-1.5 leading-relaxed">
                  Explore fabrics, zari embroidery, and matching dupattas in person at{' '}
                  {state.settings.address}.
                </p>
              </div>
              <div className="pt-6 md:pt-0 md:px-8">
                <p className="font-display text-xl font-semibold text-[#6D1B2B]">
                  Direct WhatsApp Ordering
                </p>
                <p className="text-sm text-[#665658] mt-1.5 leading-relaxed">
                  Tap any suit to confirm availability, fabric photos, and delivery directly on
                  WhatsApp.
                </p>
              </div>
              <div className="pt-6 md:pt-0 md:pl-8">
                <p className="font-display text-xl font-semibold text-[#6D1B2B]">
                  Curated Quality Fabrics
                </p>
                <p className="text-sm text-[#665658] mt-1.5 leading-relaxed">
                  Hand-selected bridal velvet, pure Banarasi katan silk, Pakistani lawn, Chanderi,
                  and Jaipur cotton.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#4A101B] text-[#FFFDF9] border-t border-[#D4AF37]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[#FFFDF9]/15">
            <div className="space-y-2">
              <p className="font-display text-3xl font-semibold tracking-wide text-[#FFFDF9]">
                {state.settings.storeName}
              </p>
              <p className="inline-flex items-center gap-1.5 text-sm text-[#EED584]">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{state.settings.address}</span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <a
                href={buildWhatsAppContactUrl(state.settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1FA855] hover:bg-[#178A44] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp: {formatPhoneDisplay(state.settings.whatsappNumber)}</span>
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F1E7]/75">
            <p>
              © {new Date().getFullYear()} {state.settings.storeName}. All rights reserved.
            </p>
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#FFFDF9]/25 text-[#F7F1E7]/90 hover:border-[#D4AF37] hover:text-[#EED584] transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {activeSuit && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1718]/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setActiveSuit(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#FFFDF9] rounded-2xl overflow-hidden shadow-2xl border border-[#E6DBD0] grid grid-cols-1 md:grid-cols-2 my-auto max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-suit-title"
          >
            <button
              type="button"
              onClick={() => setActiveSuit(null)}
              className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-[#FFFDF9]/95 border border-[#E6DBD0] text-[#1F1718] flex items-center justify-center hover:bg-[#6D1B2B] hover:text-[#FFFDF9] hover:border-[#6D1B2B] transition-colors cursor-pointer"
              aria-label="Close product details"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Image */}
            <div className="w-full aspect-[4/4] md:aspect-auto md:h-full bg-[#F7F1E7] overflow-hidden max-h-[45vh] md:max-h-[88vh]">
              <BoutiqueImage
                src={activeSuit.image}
                alt={activeSuit.name}
                className="w-full h-full object-cover object-top"
                containerClassName="w-full h-full min-h-[280px]"
                label={activeSuit.name}
              />
            </div>

            {/* Right Purchase Module */}
            <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="font-semibold tracking-wider uppercase text-[#866814]">
                    {activeSuit.category}
                  </span>
                  <span aria-hidden="true" className="text-[#E6DBD0]">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      activeSuit.stock === 'In Stock' ? 'text-[#146C43]' : 'text-[#9B2226]'
                    }`}
                  >
                    {activeSuit.stock}
                  </span>
                </div>

                <h2
                  id="modal-suit-title"
                  className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1718] leading-tight"
                >
                  {activeSuit.name}
                </h2>

                <p className="text-3xl font-bold text-[#6D1B2B] tabular-nums">
                  {formatPriceINR(activeSuit.price, state.settings.currency)}
                </p>

                <div className="pt-3 border-t border-[#E6DBD0] space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#665658]">
                      Fabric &amp; Work
                    </p>
                    <p className="text-sm text-[#1F1718] mt-1 font-medium">{activeSuit.fabric}</p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#665658]">
                      Details
                    </p>
                    <p className="text-sm text-[#665658] mt-1 leading-relaxed">
                      {activeSuit.description}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#665658]">
                      Boutique Location
                    </p>
                    <p className="text-sm text-[#1F1718] mt-1">
                      {state.settings.storeName}, {state.settings.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#E6DBD0] space-y-3">
                <a
                  href={buildWhatsAppOrderUrl(state.settings, activeSuit)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#1FA855] hover:bg-[#178A44] text-white text-sm sm:text-base font-semibold transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Order on WhatsApp</span>
                </a>
                <p className="text-xs text-center text-[#665658]">
                  Opens WhatsApp chat with {formatPhoneDisplay(state.settings.whatsappNumber)} with
                  suit name and price pre-filled.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
