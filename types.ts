
export type Tone = 'formal' | 'casual' | 'neutral' | 'creative';
export type Source = 'user' | 'optimizer' | 'culminizer';

export interface Version {
  id: string;
  text: string;
  timestamp: number;
  efficacyScore?: number;
  efficacyRationale?: string;
  source: Source;
  notes?: string;
}

export interface Thread {
  id: string;
  notepadId: string;
  title?: string; // Auto-generated from first few words or manually set
  tags: string[];
  versions: Version[];
  createdAt: number;
  updatedAt: number;
}

export interface Notepad {
  id: string;
  title: string;
  tags: string[];
  createdAt: number;
  isDeleted?: boolean;
}

export interface UserSettings {
  defaultTone: Tone;
  antiSycophancy: boolean;
  useCoT: boolean; // Chain of Thought
  stepwise: boolean;
  specificity: boolean;
}

export interface OptimizerConfig {
  tone: Tone;
  antiSycophancy: boolean;
  useCoT: boolean;
  stepwise: boolean;
  specificity: boolean;
}

export type ViewState = 'dashboard' | 'notepad' | 'notepad-best' | 'notepad-tag' | 'chat' | 'settings' | 'trash';
export type Theme = 'light' | 'dark';
