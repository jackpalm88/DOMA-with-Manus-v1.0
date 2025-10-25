import type { Template, HistoryItem, PromptData } from '../types';
import { STORAGE_KEYS, UI_CONFIG } from '../constants';

// Template storage operations
export const templateStorage = {
  getAll(): Template[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading templates:', error);
      return [];
    }
  },

  save(template: Template): void {
    try {
      const templates = this.getAll();
      const existingIndex = templates.findIndex(t => t.id === template.id);
      
      if (existingIndex >= 0) {
        templates[existingIndex] = template;
      } else {
        templates.push(template);
        
        // Limit total templates
        if (templates.length > UI_CONFIG.MAX_TEMPLATES) {
          templates.sort((a, b) => (b.lastUsed || b.createdAt) - (a.lastUsed || a.createdAt));
          templates.splice(UI_CONFIG.MAX_TEMPLATES);
        }
      }
      
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    } catch (error) {
      console.error('Error saving template:', error);
      throw new Error('Failed to save template');
    }
  },

  delete(id: string): void {
    try {
      const templates = this.getAll().filter(t => t.id !== id);
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    } catch (error) {
      console.error('Error deleting template:', error);
      throw new Error('Failed to delete template');
    }
  },

  deleteMultiple(ids: string[]): void {
    try {
      const templates = this.getAll().filter(t => !ids.includes(t.id));
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    } catch (error) {
      console.error('Error deleting templates:', error);
      throw new Error('Failed to delete templates');
    }
  },

  update(id: string, updates: Partial<Template>): void {
    try {
      const templates = this.getAll();
      const index = templates.findIndex(t => t.id === id);
      
      if (index >= 0) {
        templates[index] = { ...templates[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
      }
    } catch (error) {
      console.error('Error updating template:', error);
      throw new Error('Failed to update template');
    }
  },

  incrementUsage(id: string, success: boolean = false): void {
    try {
      const templates = this.getAll();
      const index = templates.findIndex(t => t.id === id);
      
      if (index >= 0) {
        templates[index].usageCount++;
        templates[index].lastUsed = Date.now();
        if (success) {
          templates[index].successCount++;
        }
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
      }
    } catch (error) {
      console.error('Error incrementing usage:', error);
    }
  },

  export(): string {
    const templates = this.getAll();
    return JSON.stringify(templates, null, 2);
  },

  import(jsonData: string): number {
    try {
      const imported = JSON.parse(jsonData) as Template[];
      const existing = this.getAll();
      
      let addedCount = 0;
      imported.forEach(template => {
        if (!existing.find(t => t.id === template.id)) {
          existing.push(template);
          addedCount++;
        }
      });
      
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(existing));
      return addedCount;
    } catch (error) {
      console.error('Error importing templates:', error);
      throw new Error('Failed to import templates');
    }
  },
};

// History storage operations
export const historyStorage = {
  getAll(): HistoryItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  },

  add(item: HistoryItem): void {
    try {
      const history = this.getAll();
      history.unshift(item); // Add to beginning
      
      // Limit history size
      if (history.length > UI_CONFIG.MAX_HISTORY_ITEMS) {
        history.splice(UI_CONFIG.MAX_HISTORY_ITEMS);
      }
      
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error adding history item:', error);
      throw new Error('Failed to save to history');
    }
  },

  delete(id: string): void {
    try {
      const history = this.getAll().filter(h => h.id !== id);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error deleting history item:', error);
      throw new Error('Failed to delete history item');
    }
  },

  clear(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing history:', error);
      throw new Error('Failed to clear history');
    }
  },

  markGoodResult(id: string): void {
    try {
      const history = this.getAll();
      const index = history.findIndex(h => h.id === id);
      
      if (index >= 0) {
        history[index].goodResult = true;
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
      }
    } catch (error) {
      console.error('Error marking good result:', error);
    }
  },
};

// Pinned templates operations
export const pinnedStorage = {
  getAll(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PINNED_TEMPLATES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading pinned templates:', error);
      return [];
    }
  },

  add(id: string): void {
    try {
      const pinned = this.getAll();
      if (!pinned.includes(id)) {
        pinned.push(id);
        localStorage.setItem(STORAGE_KEYS.PINNED_TEMPLATES, JSON.stringify(pinned));
      }
    } catch (error) {
      console.error('Error pinning template:', error);
    }
  },

  remove(id: string): void {
    try {
      const pinned = this.getAll().filter(p => p !== id);
      localStorage.setItem(STORAGE_KEYS.PINNED_TEMPLATES, JSON.stringify(pinned));
    } catch (error) {
      console.error('Error unpinning template:', error);
    }
  },

  toggle(id: string): boolean {
    const pinned = this.getAll();
    if (pinned.includes(id)) {
      this.remove(id);
      return false;
    } else {
      this.add(id);
      return true;
    }
  },
};

// Calculate quality score for a template
export function calculateQualityScore(template: Template): number {
  let score = 0;
  const weights = {
    completeness: 0.3,
    usage: 0.3,
    success: 0.4,
  };

  // Completeness score (0-1)
  const fields = [
    template.subject,
    template.action,
    template.environment,
    template.style,
    template.lighting,
    template.camera,
  ];
  const filledFields = fields.filter(f => f && f.trim()).length;
  const completeness = filledFields / 6;

  // Usage score (0-1, logarithmic)
  const usageScore = template.usageCount > 0 
    ? Math.min(1, Math.log10(template.usageCount + 1) / 2)
    : 0;

  // Success rate (0-1)
  const successRate = template.usageCount > 0
    ? template.successCount / template.usageCount
    : 0;

  score = 
    completeness * weights.completeness +
    usageScore * weights.usage +
    successRate * weights.success;

  return Math.round(score * 100) / 100;
}

// Calculate "Best Score" for ranking
export function calculateBestScore(template: Template): number {
  if (template.usageCount === 0) return 0;
  
  const successRate = template.successCount / template.usageCount;
  const usageBonus = Math.log10(template.usageCount + 1);
  
  return successRate * usageBonus;
}

// Search templates
export function searchTemplates(templates: Template[], query: string): Template[] {
  if (!query.trim()) return templates;
  
  const lowerQuery = query.toLowerCase();
  
  return templates.filter(template => {
    return (
      template.name.toLowerCase().includes(lowerQuery) ||
      template.category.toLowerCase().includes(lowerQuery) ||
      template.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      template.subject.toLowerCase().includes(lowerQuery) ||
      template.action.toLowerCase().includes(lowerQuery) ||
      template.environment.toLowerCase().includes(lowerQuery) ||
      template.style.toLowerCase().includes(lowerQuery)
    );
  });
}

// Filter templates by category
export function filterByCategory(templates: Template[], category: string): Template[] {
  if (category === 'All') return templates;
  return templates.filter(t => t.category === category);
}

// Sort templates
export function sortTemplates(
  templates: Template[],
  sortBy: 'name' | 'date' | 'usage' | 'score'
): Template[] {
  const sorted = [...templates];
  
  switch (sortBy) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'date':
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case 'usage':
      return sorted.sort((a, b) => b.usageCount - a.usageCount);
    case 'score':
      return sorted.sort((a, b) => calculateBestScore(b) - calculateBestScore(a));
    default:
      return sorted;
  }
}

