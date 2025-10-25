import { useState } from 'react';
import type { Notification } from '../types';
import { editImage } from '../services/gemini';
import { historyStorage } from '../services/storage';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Spinner } from './Spinner';
import { UploadIcon, XIcon, DownloadIcon } from './icons';

interface EditViewProps {
  setNotification: (notification: Notification) => void;
}

export default function EditView({ setNotification }: EditViewProps) {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [changePrompt, setChangePrompt] = useState('');
  const [keepPrompt, setKeepPrompt] = useState('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleImageUpload = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setNotification({ type: 'error', message: 'Image must be less than 10MB' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setBaseImage(reader.result as string);
      setResultImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = async () => {
    if (!baseImage || !changePrompt.trim()) {
      setNotification({ type: 'error', message: 'Please upload an image and describe changes' });
      return;
    }

    setIsEditing(true);
    try {
      const edited = await editImage({
        baseImage,
        changePrompt,
        keepPrompt: keepPrompt.trim() || undefined,
      });

      setResultImage(edited);

      // Save to history
      historyStorage.add({
        id: crypto.randomUUID(),
        type: 'edit' as any,
        prompt: `Edit: ${changePrompt}${keepPrompt ? ` | Keep: ${keepPrompt}` : ''}`,
        resultImage: edited,
        inputImages: [baseImage],
        timestamp: Date.now(),
      });

      setNotification({ type: 'success', message: 'Image edited successfully!' });
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message || 'Failed to edit image' });
    } finally {
      setIsEditing(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;

    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `doma-edited-${Date.now()}.png`;
    link.click();
  };

  const handleReset = () => {
    setBaseImage(null);
    setChangePrompt('');
    setKeepPrompt('');
    setResultImage(null);
  };

  return (
    <div className="container py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-doma-dark-gray mb-2">Edit Image</h2>
          <p className="text-doma-dark-gray/60">
            Upload an image and describe the changes you want to make
          </p>
        </div>

        {/* Upload Base Image */}
        {!baseImage ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border-2 border-dashed border-doma-dark-gray/20">
            <UploadIcon className="w-16 h-16 text-doma-dark-gray/40 mb-4" />
            <h3 className="text-lg font-semibold text-doma-dark-gray mb-2">
              Upload Image to Edit
            </h3>
            <p className="text-doma-dark-gray/60 mb-4">
              Choose an image to start editing
            </p>
            <label>
              <Button variant="outline">Choose File</Button>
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
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left - Original Image & Controls */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-doma-dark-gray">Original Image</h3>
                  <button
                    onClick={handleReset}
                    className="text-sm text-doma-red hover:underline"
                  >
                    Reset
                  </button>
                </div>
                <img
                  src={baseImage}
                  alt="Original"
                  className="w-full rounded-lg border-2 border-doma-dark-gray/10"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
                  What to Change *
                </label>
                <Textarea
                  value={changePrompt}
                  onChange={(e) => setChangePrompt(e.target.value)}
                  placeholder="Describe the changes you want (e.g., 'change background to sunset', 'add sunglasses', 'remove the person')"
                  className="min-h-[100px]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
                  What to Keep (Optional)
                </label>
                <Textarea
                  value={keepPrompt}
                  onChange={(e) => setKeepPrompt(e.target.value)}
                  placeholder="Describe what should stay the same (e.g., 'keep the person's face', 'preserve the lighting')"
                  className="min-h-[80px]"
                />
              </div>

              <Button
                onClick={handleEdit}
                disabled={isEditing || !changePrompt.trim()}
                className="w-full bg-doma-green hover:bg-doma-green/90 text-white"
                size="lg"
              >
                {isEditing ? 'Editing...' : '✏️ Edit Image'}
              </Button>
            </div>

            {/* Right - Result */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-doma-dark-gray">Edited Result</h3>
              {isEditing ? (
                <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border-2 border-doma-dark-gray/10">
                  <Spinner size="lg" />
                  <p className="mt-4 text-doma-dark-gray/60">Editing your image...</p>
                </div>
              ) : resultImage ? (
                <div className="space-y-4">
                  <img
                    src={resultImage}
                    alt="Edited"
                    className="w-full rounded-lg shadow-lg border-2 border-doma-dark-gray/10"
                  />
                  <Button onClick={handleDownload} className="w-full" variant="outline">
                    <DownloadIcon className="w-4 h-4 mr-2" />
                    Download Edited Image
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border-2 border-dashed border-doma-dark-gray/20">
                  <div className="text-6xl mb-4">✏️</div>
                  <p className="text-doma-dark-gray/60 text-center">
                    Describe your changes
                    <br />
                    and click Edit Image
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

