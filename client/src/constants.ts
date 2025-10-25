import { Tab, TabConfig } from './types';

// Tab configurations
export const TABS: TabConfig[] = [
  { id: Tab.Generate, label: 'Generate' },
  { id: Tab.Edit, label: 'Edit' },
  { id: Tab.Compose, label: 'Compose' },
  { id: Tab.History, label: 'History' },
];

// Field labels for the 6-field system
export const FIELD_LABELS: Record<string, string> = {
  subject: 'Subject',
  action: 'Action',
  environment: 'Environment',
  style: 'Style',
  lighting: 'Lighting',
  camera: 'Camera',
};

// Field descriptions
export const FIELD_DESCRIPTIONS: Record<string, string> = {
  subject: 'What or who is in the image',
  action: 'What the subject is doing',
  environment: 'Where the scene takes place',
  style: 'Artistic or visual style',
  lighting: 'Light quality and direction',
  camera: 'Angle, focus, and perspective',
};

// Template categories
export const TEMPLATE_CATEGORIES = [
  'Portrait',
  'Landscape',
  'Abstract',
  'Character',
  'Product',
  'Architecture',
  'Nature',
  'Fantasy',
  'Sci-Fi',
  'Concept Art',
  'Other',
];

// Aspect ratios
export const ASPECT_RATIOS = [
  { label: 'Square (1:1)', value: '1:1' },
  { label: 'Portrait (3:4)', value: '3:4' },
  { label: 'Landscape (16:9)', value: '16:9' },
  { label: 'Wide (21:9)', value: '21:9' },
];

// Style presets
export const STYLE_PRESETS = [
  {
    name: 'Cinematic',
    style: 'cinematic photography, dramatic lighting, film grain',
    lighting: 'dramatic side lighting with rim light',
    camera: 'shallow depth of field, 35mm lens',
  },
  {
    name: 'Anime',
    style: 'anime art style, vibrant colors, clean lines',
    lighting: 'soft diffused lighting',
    camera: 'medium shot, centered composition',
  },
  {
    name: 'Oil Painting',
    style: 'oil painting, impressionist style, visible brushstrokes',
    lighting: 'natural daylight, soft shadows',
    camera: 'classical composition, balanced framing',
  },
  {
    name: 'Photorealistic',
    style: 'photorealistic, high detail, sharp focus',
    lighting: 'natural lighting, golden hour',
    camera: 'DSLR camera, 50mm lens, f/2.8',
  },
  {
    name: 'Minimalist',
    style: 'minimalist design, clean aesthetic, simple forms',
    lighting: 'soft even lighting, no harsh shadows',
    camera: 'centered composition, negative space',
  },
  {
    name: 'Cyberpunk',
    style: 'cyberpunk aesthetic, neon colors, futuristic',
    lighting: 'neon lighting, high contrast, colored lights',
    camera: 'wide angle, dutch angle, dynamic composition',
  },
];

// Storage keys
export const STORAGE_KEYS = {
  TEMPLATES: 'doma_templates',
  HISTORY: 'doma_history',
  PINNED_TEMPLATES: 'doma_pinned_templates',
  SETTINGS: 'doma_settings',
};

// API configuration
export const API_CONFIG = {
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
  TIMEOUT: 30000,
  MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
};

// UI configuration
export const UI_CONFIG = {
  NOTIFICATION_DURATION: 5000,
  MAX_HISTORY_ITEMS: 100,
  MAX_TEMPLATES: 500,
  SEARCH_DEBOUNCE: 300,
};

// Quality scoring thresholds
export const QUALITY_THRESHOLDS = {
  EXCELLENT: 0.8,
  GOOD: 0.6,
  FAIR: 0.4,
};

// Default prompt data
export const DEFAULT_PROMPT = {
  subject: '',
  action: '',
  environment: '',
  style: '',
  lighting: '',
  camera: '',
};

// Example prompts for inspiration
export const EXAMPLE_PROMPTS = [
  {
    name: 'Fantasy Warrior',
    subject: 'armored warrior with glowing sword',
    action: 'standing heroically',
    environment: 'ancient ruins at sunset',
    style: 'fantasy art, detailed armor, epic composition',
    lighting: 'dramatic backlighting, golden hour',
    camera: 'low angle, heroic perspective',
  },
  {
    name: 'Cyberpunk City',
    subject: 'futuristic cityscape',
    action: 'bustling with activity',
    environment: 'neon-lit streets, rain-soaked pavement',
    style: 'cyberpunk aesthetic, high contrast',
    lighting: 'neon signs, colored reflections',
    camera: 'wide angle, street level view',
  },
  {
    name: 'Serene Nature',
    subject: 'peaceful mountain lake',
    action: 'reflecting surrounding peaks',
    environment: 'alpine meadow, wildflowers',
    style: 'landscape photography, natural colors',
    lighting: 'soft morning light, mist',
    camera: 'wide angle, symmetrical composition',
  },
];

