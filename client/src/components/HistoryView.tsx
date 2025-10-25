import { useState, useEffect } from 'react';
import type { HistoryItem, Notification } from '../types';
import { historyStorage } from '../services/storage';
import { Button } from './ui/button';
import { DownloadIcon, TrashIcon, CheckIcon } from './icons';

interface HistoryViewProps {
  setNotification: (notification: Notification) => void;
}

export default function HistoryView({ setNotification }: HistoryViewProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const items = historyStorage.getAll();
    setHistory(items);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this history item?')) {
      historyStorage.delete(id);
      loadHistory();
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
      setNotification({ type: 'success', message: 'History item deleted' });
    }
  };

  const handleClearAll = () => {
    if (confirm('Clear all history? This cannot be undone.')) {
      historyStorage.clear();
      loadHistory();
      setSelectedItem(null);
      setNotification({ type: 'success', message: 'History cleared' });
    }
  };

  const handleMarkGood = (id: string) => {
    historyStorage.markGoodResult(id);
    loadHistory();
    setNotification({ type: 'success', message: 'Marked as good result!' });
  };

  const handleDownload = (imageUrl: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `doma-${Date.now()}.png`;
    link.click();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      generate: '🎨 Generate',
      edit: '✏️ Edit',
      compose: '🎭 Compose',
    };
    return labels[type] || type;
  };

  return (
    <div className="container py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-doma-dark-gray mb-2">History</h2>
            <p className="text-doma-dark-gray/60">
              {history.length} generation{history.length !== 1 ? 's' : ''}
            </p>
          </div>
          {history.length > 0 && (
            <Button onClick={handleClearAll} variant="outline" className="text-doma-red">
              <TrashIcon className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-doma-dark-gray/20">
            <div className="text-6xl mb-4">📜</div>
            <h3 className="text-xl font-semibold text-doma-dark-gray mb-2">No History Yet</h3>
            <p className="text-doma-dark-gray/60">
              Your generated images will appear here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* History Grid */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`relative cursor-pointer group rounded-lg overflow-hidden border-2 transition-all ${
                    selectedItem?.id === item.id
                      ? 'border-doma-green shadow-lg'
                      : 'border-doma-dark-gray/10 hover:border-doma-green/50'
                  }`}
                >
                  <img
                    src={item.resultImage}
                    alt="History"
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-2">
                      <div className="text-white text-xs font-medium">
                        {getTypeLabel(item.type)}
                      </div>
                      <div className="text-white/80 text-xs">
                        {formatDate(item.timestamp)}
                      </div>
                    </div>
                  </div>
                  {item.goodResult && (
                    <div className="absolute top-2 right-2 bg-doma-green text-white p-1 rounded-full">
                      <CheckIcon className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Detail Panel */}
            <div className="lg:col-span-1">
              {selectedItem ? (
                <div className="sticky top-24 bg-white rounded-lg border-2 border-doma-dark-gray/10 p-4 space-y-4">
                  <div>
                    <img
                      src={selectedItem.resultImage}
                      alt="Selected"
                      className="w-full rounded-lg"
                    />
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-doma-dark-gray mb-1">
                      {getTypeLabel(selectedItem.type)}
                    </div>
                    <div className="text-xs text-doma-dark-gray/60">
                      {formatDate(selectedItem.timestamp)}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-doma-dark-gray mb-2">
                      Prompt
                    </div>
                    <div className="text-sm text-doma-dark-gray/70 bg-doma-cream/50 rounded p-2 max-h-32 overflow-y-auto">
                      {selectedItem.prompt}
                    </div>
                  </div>

                  {selectedItem.inputImages && selectedItem.inputImages.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-doma-dark-gray mb-2">
                        Input Images
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedItem.inputImages.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`Input ${idx + 1}`}
                            className="w-full h-20 object-cover rounded border border-doma-dark-gray/10"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedItem.promptData && (
                    <div>
                      <div className="text-sm font-semibold text-doma-dark-gray mb-2">
                        Structured Fields
                      </div>
                      <div className="text-xs space-y-1">
                        {Object.entries(selectedItem.promptData).map(([key, value]) => {
                          if (!value) return null;
                          return (
                            <div key={key} className="bg-doma-cream/50 rounded p-2">
                              <span className="font-semibold capitalize">{key}:</span> {value}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleDownload(selectedItem.resultImage)}
                      className="flex-1"
                      variant="outline"
                      size="sm"
                    >
                      <DownloadIcon className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                    {!selectedItem.goodResult && (
                      <Button
                        onClick={() => handleMarkGood(selectedItem.id)}
                        className="flex-1 bg-doma-green text-white"
                        size="sm"
                      >
                        <CheckIcon className="w-3 h-3 mr-1" />
                        Good
                      </Button>
                    )}
                  </div>

                  <Button
                    onClick={() => handleDelete(selectedItem.id)}
                    variant="outline"
                    className="w-full text-doma-red"
                    size="sm"
                  >
                    <TrashIcon className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              ) : (
                <div className="sticky top-24 bg-white rounded-lg border-2 border-dashed border-doma-dark-gray/20 p-8 text-center">
                  <div className="text-4xl mb-2">👆</div>
                  <p className="text-doma-dark-gray/60 text-sm">
                    Select an item to view details
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

