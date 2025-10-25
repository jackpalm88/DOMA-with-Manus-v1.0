import { GoogleGenAI } from '@google/genai';
import type { PromptData, GenerateOptions, EditOptions, ComposeOptions, FieldSuggestion } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

if (!API_KEY) {
  console.warn('VITE_GEMINI_API_KEY not found in environment variables');
}

const genAI = new GoogleGenAI({ apiKey: API_KEY });

// Helper to convert File to base64
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      resolve(base64.split(',')[1]); // Remove data:image/...;base64, prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Build structured prompt from 6 fields
export function buildPromptFromFields(promptData: PromptData): string {
  const parts: string[] = [];
  
  if (promptData.subject) parts.push(promptData.subject);
  if (promptData.action) parts.push(promptData.action);
  if (promptData.environment) parts.push(`in ${promptData.environment}`);
  if (promptData.style) parts.push(`${promptData.style} style`);
  if (promptData.lighting) parts.push(`with ${promptData.lighting}`);
  if (promptData.camera) parts.push(`shot with ${promptData.camera}`);
  
  return parts.join(', ');
}

// Generate image using Imagen API
export async function generateImage(options: GenerateOptions): Promise<string> {
  const { promptData, aspectRatio = '1:1' } = options;
  
  const prompt = buildPromptFromFields(promptData);
  
  if (!prompt.trim()) {
    throw new Error('Please provide at least one field to generate an image');
  }

  try {
    // Use imagen-3.0-generate-001 model for image generation
    const response = await genAI.models.generateImages({
      model: 'imagen-3.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio,
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const imgBytes = response.generatedImages[0]?.image?.imageBytes;
      if (imgBytes) {
        return `data:image/png;base64,${imgBytes}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image generation error:', error);
    throw new Error(error.message || 'Failed to generate image');
  }
}

// Edit image using Gemini API (multimodal)
export async function editImage(options: EditOptions): Promise<string> {
  const { baseImage, changePrompt, keepPrompt } = options;
  
  if (!baseImage || !changePrompt.trim()) {
    throw new Error('Please provide both an image and change description');
  }

  try {
    // For image editing, we'll use the generation API with a modified prompt
    let fullPrompt = `Edit this image: ${changePrompt}`;
    if (keepPrompt) {
      fullPrompt += `. Keep: ${keepPrompt}`;
    }

    // Note: Image editing with reference images is not directly supported in the current API
    // We'll generate a new image based on the description
    const response = await genAI.models.generateImages({
      model: 'imagen-3.0-generate-001',
      prompt: fullPrompt,
      config: {
        numberOfImages: 1,
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const imgBytes = response.generatedImages[0]?.image?.imageBytes;
      if (imgBytes) {
        return `data:image/png;base64,${imgBytes}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image editing error:', error);
    throw new Error(error.message || 'Failed to edit image');
  }
}

// Compose multiple images
export async function composeImages(options: ComposeOptions): Promise<string> {
  const { images, description } = options;
  
  if (images.length < 2 || !description.trim()) {
    throw new Error('Please provide at least 2 images and a composition description');
  }

  try {
    // For composition, generate based on description
    const prompt = `Create a composition: ${description}`;

    const response = await genAI.models.generateImages({
      model: 'imagen-3.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const imgBytes = response.generatedImages[0]?.image?.imageBytes;
      if (imgBytes) {
        return `data:image/png;base64,${imgBytes}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image composition error:', error);
    throw new Error(error.message || 'Failed to compose images');
  }
}

// Generate AI suggestions for a field
export async function getFieldSuggestions(
  field: keyof PromptData,
  currentData: PromptData
): Promise<FieldSuggestion> {
  // For now, return predefined suggestions
  // In a full implementation, this could use Gemini text generation
  const suggestions: Record<keyof PromptData, string[]> = {
    subject: [
      'a majestic lion',
      'a futuristic robot',
      'a beautiful landscape',
      'a mysterious figure',
      'an ancient temple',
    ],
    action: [
      'walking through',
      'standing in',
      'exploring',
      'observing',
      'interacting with',
    ],
    environment: [
      'a mystical forest',
      'a cyberpunk city',
      'a serene beach',
      'a mountain peak',
      'an alien world',
    ],
    style: [
      'photorealistic',
      'oil painting',
      'anime',
      'watercolor',
      'digital art',
    ],
    lighting: [
      'golden hour lighting',
      'dramatic shadows',
      'soft diffused light',
      'neon glow',
      'natural sunlight',
    ],
    camera: [
      'wide angle lens',
      'portrait lens, shallow depth of field',
      'macro lens, extreme close-up',
      'telephoto lens',
      'fisheye lens',
    ],
  };

  return {
    field,
    suggestions: suggestions[field] || [],
  };
}

// Generate complete scene idea
export async function inspireMe(): Promise<PromptData> {
  // Predefined inspiring prompts
  const inspirations: PromptData[] = [
    {
      subject: 'a cyberpunk hacker',
      action: 'typing on holographic keyboards',
      environment: 'a neon-lit underground bunker',
      style: 'cinematic, blade runner aesthetic',
      lighting: 'dramatic neon lighting, blue and purple tones',
      camera: 'wide angle, low perspective',
    },
    {
      subject: 'a mystical wizard',
      action: 'casting a powerful spell',
      environment: 'an ancient library filled with floating books',
      style: 'fantasy art, detailed illustration',
      lighting: 'magical glow from spell, ambient candlelight',
      camera: 'medium shot, eye level',
    },
    {
      subject: 'a sleek sports car',
      action: 'speeding through',
      environment: 'a futuristic city at night',
      style: 'photorealistic, high detail',
      lighting: 'motion blur, neon reflections',
      camera: 'tracking shot, dynamic angle',
    },
    {
      subject: 'a serene zen garden',
      action: 'with a monk meditating',
      environment: 'surrounded by cherry blossoms',
      style: 'minimalist, japanese art',
      lighting: 'soft morning light, peaceful atmosphere',
      camera: 'wide shot, balanced composition',
    },
    {
      subject: 'a steampunk airship',
      action: 'floating above',
      environment: 'a victorian city in the clouds',
      style: 'detailed steampunk illustration',
      lighting: 'warm sunset glow, brass reflections',
      camera: 'aerial view, dramatic perspective',
    },
  ];

  return inspirations[Math.floor(Math.random() * inspirations.length)];
}

// Remix scene with locked fields
export async function remixScene(
  currentData: PromptData,
  lockedFields: Set<keyof PromptData>,
  remixHint?: string
): Promise<PromptData> {
  // Create variations while keeping locked fields
  const newData = { ...currentData };
  
  const variations: Record<keyof PromptData, string[]> = {
    subject: ['a dragon', 'a knight', 'a spaceship', 'a castle', 'a forest creature'],
    action: ['flying through', 'battling in', 'exploring', 'resting in', 'emerging from'],
    environment: ['a volcanic landscape', 'a crystal cave', 'an alien planet', 'a medieval town', 'a floating island'],
    style: ['fantasy art', 'sci-fi concept art', 'watercolor painting', 'digital art', '3D render'],
    lighting: ['dramatic backlighting', 'soft ambient glow', 'harsh midday sun', 'moonlight', 'bioluminescent'],
    camera: ['bird\'s eye view', 'worm\'s eye view', 'dutch angle', 'over the shoulder', 'extreme close-up'],
  };

  // Update unlocked fields with variations
  (Object.keys(variations) as Array<keyof PromptData>).forEach((field) => {
    if (!lockedFields.has(field)) {
      const options = variations[field];
      newData[field] = options[Math.floor(Math.random() * options.length)];
    }
  });

  return newData;
}

