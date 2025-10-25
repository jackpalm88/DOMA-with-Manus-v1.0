import { useState, useEffect } from 'react';
import type { Template, Notification, PromptData } from '../types';
import { templateStorage, searchTemplates, filterByCategory, sortTemplates, calculateBestScore } from '../services/storage';
import { TEMPLATE_CATEGORIES } from '../constants';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { SearchIcon, XIcon, TrashIcon, PinIcon, EditIcon, DownloadIcon, UploadIcon } from './icons';

interface PromptsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  setNotification: (notification: Notification) => void;
  onApplyTemplate?: (template: Template) => void;
}

export default function PromptsManager({
  isOpen,
  onClose,
  setNotification,
  onApplyTemplate,
}: PromptsManagerProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'usage' | 'score'>('date');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);

  useEffect(() => {
    applyFilters();
  }, [templates, searchQuery, selectedCategory, sortBy]);

  const loadTemplates = () => {
    const loaded = templateStorage.getAll();
    setTemplates(loaded);
  };

  const applyFilters = () => {
    let filtered = templates;

    // Search
    if (searchQuery.trim()) {
      filtered = searchTemplates(filtered, searchQuery);
    }

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filterByCategory(filtered, selectedCategory);
    }

    // Sort
    filtered = sortTemplates(filtered, sortBy);

    setFilteredTemplates(filtered);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this template?')) {
      templateStorage.delete(id);
      loadTemplates();
      if (selectedTemplate?.id === id) {
        setSelectedTemplate(null);
      }
      setNotification({ type: 'success', message: 'Template deleted' });
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (confirm(`Delete ${selectedIds.size} templates?`)) {
      templateStorage.deleteMultiple(Array.from(selectedIds));
      loadTemplates();
      setSelectedIds(new Set());
      setNotification({ type: 'success', message: `${selectedIds.size} templates deleted` });
    }
  };

  const handleExport = () => {
    const data = templateStorage.export();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `doma-templates-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotification({ type: 'success', message: 'Templates exported' });
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        const count = templateStorage.import(data);
        loadTemplates();
        setNotification({ type: 'success', message: `Imported ${count} templates` });
      } catch (error) {
        setNotification({ type: 'error', message: 'Failed to import templates' });
      }
    };
    reader.readAsText(file);
  };

  const handleApply = (template: Template) => {
    templateStorage.incrementUsage(template.id);
    loadTemplates();
    onApplyTemplate?.(template);
    onClose();
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-doma-dark-gray/10">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-doma-dark-gray">Prompts Manager</h2>
              <p className="text-sm text-doma-dark-gray/60">
                {filteredTemplates.length} of {templates.length} templates
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-doma-dark-gray/50 hover:text-doma-dark-gray transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="flex-1 min-w-[200px] relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-doma-dark-gray/40" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border border-doma-dark-gray/20 bg-white text-sm"
            >
              <option value="All">All Categories</option>
              {TEMPLATE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-lg border border-doma-dark-gray/20 bg-white text-sm"
            >
              <option value="date">Newest</option>
              <option value="name">Name</option>
              <option value="usage">Most Used</option>
              <option value="score">Best Score</option>
            </select>

            {/* Actions */}
            <Button onClick={handleExport} variant="outline" size="sm">
              <DownloadIcon className="w-4 h-4 mr-1" />
              Export
            </Button>
            <label>
              <Button variant="outline" size="sm">
                <UploadIcon className="w-4 h-4 mr-1" />
                Import
              </Button>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImport(file);
                }}
              />
            </label>
            {selectedIds.size > 0 && (
              <Button onClick={handleBulkDelete} variant="outline" size="sm" className="text-doma-red">
                <TrashIcon className="w-4 h-4 mr-1" />
                Delete ({selectedIds.size})
              </Button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Template List */}
          <div className="flex-1 overflow-y-auto p-6">
            {filteredTemplates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-doma-dark-gray mb-2">
                  {templates.length === 0 ? 'No Templates Yet' : 'No Results'}
                </h3>
                <p className="text-doma-dark-gray/60">
                  {templates.length === 0
                    ? 'Save your first template from the Generate view'
                    : 'Try a different search or filter'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedTemplate?.id === template.id
                        ? 'border-doma-green bg-doma-green/5'
                        : 'border-doma-dark-gray/10 hover:border-doma-green/50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-doma-dark-gray">{template.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-doma-yellow/20 text-doma-dark-gray px-2 py-0.5 rounded">
                            {template.category}
                          </span>
                          {template.usageCount > 0 && (
                            <span className="text-xs text-doma-dark-gray/60">
                              Used {template.usageCount}×
                            </span>
                          )}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(template.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleSelect(template.id);
                        }}
                        className="mt-1"
                      />
                    </div>

                    <div className="text-xs text-doma-dark-gray/70 space-y-1">
                      {template.subject && (
                        <div className="truncate">
                          <span className="font-semibold">Subject:</span> {template.subject}
                        </div>
                      )}
                      {template.style && (
                        <div className="truncate">
                          <span className="font-semibold">Style:</span> {template.style}
                        </div>
                      )}
                    </div>

                    {template.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {template.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-doma-cream text-doma-dark-gray px-2 py-0.5 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-doma-dark-gray/10 flex gap-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApply(template);
                        }}
                        size="sm"
                        className="flex-1 bg-doma-green text-white"
                      >
                        Apply
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(template.id);
                        }}
                        size="sm"
                        variant="outline"
                        className="text-doma-red"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selectedTemplate && (
            <div className="w-80 border-l border-doma-dark-gray/10 p-6 overflow-y-auto bg-doma-cream/30">
              <h3 className="text-lg font-bold text-doma-dark-gray mb-4">Template Details</h3>

              <div className="space-y-4">
                <div>
                  <div className="text-sm font-semibold text-doma-dark-gray mb-1">Name</div>
                  <div className="text-sm text-doma-dark-gray/70">{selectedTemplate.name}</div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-doma-dark-gray mb-1">Category</div>
                  <div className="text-sm text-doma-dark-gray/70">{selectedTemplate.category}</div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-doma-dark-gray mb-1">Stats</div>
                  <div className="text-xs space-y-1">
                    <div>Used: {selectedTemplate.usageCount} times</div>
                    <div>Success: {selectedTemplate.successCount} times</div>
                    <div>
                      Score: {calculateBestScore(selectedTemplate).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-doma-dark-gray mb-2">Fields</div>
                  <div className="space-y-2 text-xs">
                    {(Object.keys(selectedTemplate) as Array<keyof PromptData>).map((key) => {
                      if (!['subject', 'action', 'environment', 'style', 'lighting', 'camera'].includes(key)) return null;
                      const value = selectedTemplate[key];
                      if (!value) return null;
                      return (
                        <div key={key} className="bg-white rounded p-2">
                          <div className="font-semibold capitalize mb-1">{key}</div>
                          <div className="text-doma-dark-gray/70">{value}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {selectedTemplate.tags.length > 0 && (
                  <div>
                    <div className="text-sm font-semibold text-doma-dark-gray mb-2">Tags</div>
                    <div className="flex flex-wrap gap-1">
                      {selectedTemplate.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-doma-yellow/20 text-doma-dark-gray px-2 py-1 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

