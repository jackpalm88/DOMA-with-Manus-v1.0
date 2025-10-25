// Core types for DOMA Image Studio

export enum Tab {
  Generate = 'generate',
  Edit = 'edit',
  Compose = 'compose',
  History = 'history',
}

export interface PromptData {
  subject: string;
  action: string;
  environment: string;
  style: string;
  lighting: string;
  camera: string;
}

export interface ImageFile {
  file: File;
  preview: string;
}

export interface HistoryItem {
  id: string;
  type: Tab;
  prompt: string;
  resultImage: string;
  inputImages: string[];
  timestamp: number;
  promptData?: PromptData;
  goodResult?: boolean;
}

export interface Template extends PromptData {
  id: string;
  name: string;
  category: string;
  tags: string[];
  createdAt: number;
  lastUsed?: number;
  usageCount: number;
  successCount: number;
  pinned?: boolean;
}

export interface Notification {
  type: 'success' | 'error';
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface TabConfig {
  id: Tab;
  label: string;
}

export interface GenerateOptions {
  promptData: PromptData;
  subjectImage?: ImageFile;
  environmentImage?: ImageFile;
  aspectRatio?: string;
  numImages?: number;
}

export interface EditOptions {
  baseImage: string;
  changePrompt: string;
  keepPrompt?: string;
  maskImage?: string;
}

export interface ComposeOptions {
  images: string[];
  description: string;
  aspectRatio?: string;
}

export interface FieldSuggestion {
  field: keyof PromptData;
  suggestions: string[];
}

export interface QualityScore {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor';
  issues: string[];
}

