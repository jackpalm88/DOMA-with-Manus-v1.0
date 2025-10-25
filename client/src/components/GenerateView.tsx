import { useState, useEffect } from 'react';
import type { PromptData, ImageFile, Notification, Template } from '../types';
import { FIELD_LABELS, FIELD_DESCRIPTIONS, STYLE_PRESETS, DEFAULT_PROMPT } from '../constants';
import { generateImage, inspireMe, remixScene, buildPromptFromFields } from '../services/gemini';
import { templateStorage, historyStorage } from '../services/storage';
import { Button } from './ui/button';
import { Spinner, MiniSpinner } from './Spinner';
import { LockIcon, UnlockIcon, UploadIcon, XIcon, DownloadIcon } from './icons';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

interface GenerateViewProps {
  setNotification: (notification: Notification) => void;
}

export default function GenerateView({ setNotification }: GenerateViewProps) {
  const [promptData, setPromptData] = useState<PromptData>(DEFAULT_PROMPT);
  const [subjectImage, setSubjectImage] = useState<ImageFile | null>(null);
  const [environmentImage, setEnvironmentImage] = useState<ImageFile | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isInspiring, setIsInspiring] = useState(false);
  const [isRemixing, setIsRemixing] = useState(false);
  const [lockedFields, setLockedFields] = useState<Record<keyof PromptData, boolean>>({
    subject: false,
    action: false,
    environment: false,
    style: false,
    lighting: false,
    camera: false,
  });
  const [remixHint, setRemixHint] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handleFieldChange = (field: keyof PromptData, value: string) => {
    setPromptData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleLock = (field: keyof PromptData) => {
    setLockedFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleImageUpload = (type: 'subject' | 'environment', file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setNotification({ type: 'error', message: 'Image must be less than 10MB' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const imageFile: ImageFile = {
        file,
        preview: reader.result as string,
      };

      if (type === 'subject') {
        setSubjectImage(imageFile);
      } else {
        setEnvironmentImage(imageFile);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (type: 'subject' | 'environment') => {
    if (type === 'subject') {
      setSubjectImage(null);
    } else {
      setEnvironmentImage(null);
    }
  };

  const handleInspireMe = async () => {
    setIsInspiring(true);
    try {
      const inspired = await inspireMe();
      setPromptData(inspired);
      setNotification({ type: 'success', message: 'New scene idea generated!' });
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message || 'Failed to generate idea' });
    } finally {
      setIsInspiring(false);
    }
  };

  const handleRemixScene = async () => {
    setIsRemixing(true);
    try {
      // Convert lockedFields object to Set
      const lockedSet = new Set<keyof PromptData>();
      (Object.keys(lockedFields) as Array<keyof PromptData>).forEach((key) => {
        if (lockedFields[key]) lockedSet.add(key);
      });
      const remixed = await remixScene(promptData, lockedSet, remixHint);
      setPromptData(remixed);
      setRemixHint('');
      setNotification({ type: 'success', message: 'Scene remixed!' });
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message || 'Failed to remix scene' });
    } finally {
      setIsRemixing(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const image = await generateImage({
        promptData,
        subjectImage: subjectImage || undefined,
        environmentImage: environmentImage || undefined,
      });
      
      setResultImage(image);
      
      // Save to history
      const prompt = buildPromptFromFields(promptData);
      historyStorage.add({
        id: crypto.randomUUID(),
        type: 'generate' as any,
        prompt,
        resultImage: image,
        inputImages: [
          subjectImage?.preview,
          environmentImage?.preview,
        ].filter(Boolean) as string[],
        timestamp: Date.now(),
        promptData,
      });
      
      setNotification({ type: 'success', message: 'Image generated successfully!' });
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message || 'Failed to generate image' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveTemplate = () => {
    const name = prompt('Enter template name:');
    if (!name) return;

    const template: Template = {
      ...promptData,
      id: crypto.randomUUID(),
      name,
      category: 'Other',
      tags: [],
      createdAt: Date.now(),
      usageCount: 0,
      successCount: 0,
    };

    templateStorage.save(template);
    setNotification({ type: 'success', message: `Template "${name}" saved!` });
  };

  const handleDownload = () => {
    if (!resultImage) return;
    
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `doma-${Date.now()}.png`;
    link.click();
  };

  const applyPreset = (presetName: string) => {
    const preset = STYLE_PRESETS.find((p) => p.name === presetName);
    if (preset) {
      setPromptData((prev) => ({
        ...prev,
        style: preset.style,
        lighting: preset.lighting,
        camera: preset.camera,
      }));
      setSelectedPreset(presetName);
      setNotification({ type: 'success', message: `Applied ${presetName} preset` });
    }
  };

  const hasAnyField = Object.values(promptData).some((v) => v.trim());

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Scene Composer */}
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-doma-dark-gray mb-2">Scene Composer</h2>
            <p className="text-doma-dark-gray/60">
              Build your image with structured 6-field prompting
            </p>
          </div>

          {/* Style Presets */}
          <div>
            <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
              Quick Presets
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset.name)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedPreset === preset.name
                      ? 'bg-doma-green text-white'
                      : 'bg-white text-doma-dark-gray hover:bg-doma-yellow/20 border border-doma-dark-gray/10'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* 6 Field System */}
          <div className="space-y-4">
            {(Object.keys(promptData) as Array<keyof PromptData>).map((field) => (
              <div key={field} className="relative">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-doma-dark-gray">
                    {FIELD_LABELS[field]}
                  </label>
                  <button
                    onClick={() => toggleLock(field)}
                    className="p-1 rounded hover:bg-doma-yellow/20 transition-colors"
                    title={lockedFields[field] ? 'Unlock field' : 'Lock field for remix'}
                  >
                    {lockedFields[field] ? (
                      <LockIcon className="w-4 h-4 text-doma-green" />
                    ) : (
                      <UnlockIcon className="w-4 h-4 text-doma-dark-gray/40" />
                    )}
                  </button>
                </div>
                <Textarea
                  value={promptData[field]}
                  onChange={(e) => handleFieldChange(field, e.target.value)}
                  placeholder={FIELD_DESCRIPTIONS[field]}
                  className="min-h-[60px] resize-none"
                  disabled={lockedFields[field]}
                />
              </div>
            ))}
          </div>

          {/* Reference Images */}
          <div className="grid grid-cols-2 gap-4">
            {/* Subject Image */}
            <div>
              <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
                Subject Image
              </label>
              {subjectImage ? (
                <div className="relative">
                  <img
                    src={subjectImage.preview}
                    alt="Subject"
                    className="w-full h-32 object-cover rounded-lg border-2 border-doma-dark-gray/10"
                  />
                  <button
                    onClick={() => handleRemoveImage('subject')}
                    className="absolute top-2 right-2 p-1 bg-doma-red text-white rounded-full hover:bg-doma-red/80"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-doma-dark-gray/20 rounded-lg cursor-pointer hover:border-doma-green transition-colors">
                  <UploadIcon className="w-8 h-8 text-doma-dark-gray/40 mb-2" />
                  <span className="text-sm text-doma-dark-gray/60">Upload subject</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload('subject', file);
                    }}
                  />
                </label>
              )}
            </div>

            {/* Environment Image */}
            <div>
              <label className="block text-sm font-semibold text-doma-dark-gray mb-2">
                Environment Reference
              </label>
              {environmentImage ? (
                <div className="relative">
                  <img
                    src={environmentImage.preview}
                    alt="Environment"
                    className="w-full h-32 object-cover rounded-lg border-2 border-doma-dark-gray/10"
                  />
                  <button
                    onClick={() => handleRemoveImage('environment')}
                    className="absolute top-2 right-2 p-1 bg-doma-red text-white rounded-full hover:bg-doma-red/80"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-doma-dark-gray/20 rounded-lg cursor-pointer hover:border-doma-green transition-colors">
                  <UploadIcon className="w-8 h-8 text-doma-dark-gray/40 mb-2" />
                  <span className="text-sm text-doma-dark-gray/60">Upload reference</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload('environment', file);
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          {/* AI Actions */}
          <div className="space-y-3">
            <Button
              onClick={handleInspireMe}
              disabled={isInspiring}
              className="w-full"
              variant="outline"
            >
              {isInspiring ? <MiniSpinner /> : '✨ Inspire Me'}
            </Button>

            {hasAnyField && (
              <>
                <div className="space-y-2">
                  <Input
                    value={remixHint}
                    onChange={(e) => setRemixHint(e.target.value)}
                    placeholder="Remix hint (optional): e.g., 'make it darker'"
                  />
                  <Button
                    onClick={handleRemixScene}
                    disabled={isRemixing}
                    className="w-full"
                    variant="outline"
                  >
                    {isRemixing ? <MiniSpinner /> : '🔄 Remix Scene'}
                  </Button>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full bg-doma-green hover:bg-doma-green/90 text-white"
                  size="lg"
                >
                  {isGenerating ? <MiniSpinner /> : '🎨 Generate Image'}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Right Column - Result */}
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-doma-dark-gray mb-2">Result</h2>
            <p className="text-doma-dark-gray/60">Your generated image will appear here</p>
          </div>

          {isGenerating ? (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-2xl border-2 border-doma-dark-gray/10">
              <Spinner size="lg" />
              <p className="mt-4 text-doma-dark-gray/60">Generating your image...</p>
            </div>
          ) : resultImage ? (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={resultImage}
                  alt="Generated"
                  className="w-full rounded-2xl shadow-lg border-2 border-doma-dark-gray/10"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleDownload} className="flex-1" variant="outline">
                  <DownloadIcon className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button onClick={handleSaveTemplate} className="flex-1" variant="outline">
                  💾 Save Template
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-2xl border-2 border-dashed border-doma-dark-gray/20">
              <div className="text-6xl mb-4">🎨</div>
              <p className="text-doma-dark-gray/60 text-center">
                Fill in the fields and click Generate
                <br />
                or use Inspire Me for a random idea
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

