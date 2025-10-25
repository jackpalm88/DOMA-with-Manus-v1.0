import { useState } from 'react';
import type { Notification } from '../types';
import { composeImages } from '../services/gemini';
import { historyStorage } from '../services/storage';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Spinner } from './Spinner';
import { UploadIcon, XIcon, DownloadIcon } from './icons';

interface ComposeViewProps {
  setNotification: (notification: Notification) => void;
}

export default function ComposeView({ setNotification }: ComposeViewProps) {
  const [images, setImages] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);

  const handleImageUpload = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setNotification({ type: 'error', message: 'Image must be less than 10MB' });
      return;
    }

    if (images.length >= 3) {
      setNotification({ type: 'error', message: 'Maximum 3 images allowed' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImages((prev) => [...prev, reader.result as string]);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCompose = async () => {
    if (images.length < 2) {
      setNotification({ type: 'error', message: 'Please upload at least 2 images' });
      return;
    }

    if (!description.trim()) {
      setNotification({ type: 'error', message: 'Please describe how to compose the images' });
      return;
    }

    setIsComposing(true);
    try {
      const composed = await composeImages({
        images,
        description,
      });

      setResultImage(composed);

      // Save to history
      historyStorage.add({
        id: crypto.randomUUID(),
        type: 'compose' as any,
        prompt: `Compose: ${description}`,
        resultImage: composed,
        inputImages: images,
        timestamp: Date.now(),
      });

      setNotification({ type: 'success', message: 'Images composed successfully!' });
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message || 'Failed to compose images' });
    } finally {
      setIsComposing(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;

    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `doma-composed-${Date.now()}.png`;
    link.click();
  };

  const handleReset = () => {
    setImages([]);
    setDescription('');
    setResultImage(null);
  };

  return (
    <div className="container py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-doma-dark-gray mb-2">Compose Images</h2>
          <p className="text-doma-dark-gray/60">
            Combine multiple images into one composition
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Input Images & Controls */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-doma-dark-gray">
                  Input Images ({images.length}/3)
                </h3>
                {images.length > 0 && (
                  <button
                    onClick={handleReset}
                    className="text-sm text-doma-red hover:underline"
                  >
                    Reset All
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 mb-3">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt={`Input ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-doma-dark-gray/10"
                    />
                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 p-1 bg-doma-red text-white rounded-full hover:bg-doma-red/80"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {images.length < 3 && (
                  <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-doma-dark-gray/20 rounded-lg cursor-pointer hover:border-doma-green transition-colors">
                    <UploadIcon className="w-6 h-6 text-doma-dark-gray/40 mb-1" />
                    <span className="text-xs text-doma-dark-gray/60">Add image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
                Composition Description *
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how to combine the images (e.g., 'merge the person from image 1 with the background from image 2', 'create a collage with all images', 'blend them seamlessly')"
                className="min-h-[120px]"
              />
            </div>

            <div className="bg-doma-yellow/10 border border-doma-yellow/30 rounded-lg p-4">
              <h4 className="font-semibold text-doma-dark-gray mb-2">💡 Tips:</h4>
              <ul className="text-sm text-doma-dark-gray/70 space-y-1">
                <li>• Upload 2-3 images to combine</li>
                <li>• Be specific about how to merge them</li>
                <li>• Mention which elements to keep from each</li>
                <li>• Describe the desired final composition</li>
              </ul>
            </div>

            <Button
              onClick={handleCompose}
              disabled={isComposing || images.length < 2 || !description.trim()}
              className="w-full bg-doma-green hover:bg-doma-green/90 text-white"
              size="lg"
            >
              {isComposing ? 'Composing...' : '🎭 Compose Images'}
            </Button>
          </div>

          {/* Right - Result */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-doma-dark-gray">Composed Result</h3>
            {isComposing ? (
              <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border-2 border-doma-dark-gray/10">
                <Spinner size="lg" />
                <p className="mt-4 text-doma-dark-gray/60">Composing your images...</p>
              </div>
            ) : resultImage ? (
              <div className="space-y-4">
                <img
                  src={resultImage}
                  alt="Composed"
                  className="w-full rounded-lg shadow-lg border-2 border-doma-dark-gray/10"
                />
                <Button onClick={handleDownload} className="w-full" variant="outline">
                  <DownloadIcon className="w-4 h-4 mr-2" />
                  Download Composed Image
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border-2 border-dashed border-doma-dark-gray/20">
                <div className="text-6xl mb-4">🎭</div>
                <p className="text-doma-dark-gray/60 text-center">
                  Upload 2-3 images
                  <br />
                  and describe the composition
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

