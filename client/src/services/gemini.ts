import { GoogleGenerativeAI } from '@google/generative-ai';
import type { PromptData, GenerateOptions, EditOptions, ComposeOptions, FieldSuggestion } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

if (!API_KEY) {
  console.warn('VITE_GEMINI_API_KEY not found in environment variables');
}

const genAI = new GoogleGenerativeAI(API_KEY);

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

// Generate image using Gemini API
export async function generateImage(options: GenerateOptions): Promise<string> {
  const { promptData, subjectImage, environmentImage, aspectRatio = '1:1' } = options;
  
  const prompt = buildPromptFromFields(promptData);
  
  if (!prompt.trim()) {
    throw new Error('Please provide at least one field to generate an image');
  }

  try {
    // Use imagen-3.0-generate-001 model for image generation
    const model = genAI.getGenerativeModel({ model: 'imagen-3.0-generate-001' });
    
    // Build the generation request
    const parts: any[] = [{ text: prompt }];
    
    // Add subject image if provided
    if (subjectImage) {
      const base64Data = await fileToBase64(subjectImage.file);
      parts.push({
        inlineData: {
          mimeType: subjectImage.file.type,
          data: base64Data,
        },
      });
      parts.push({ text: 'Use this as the main subject' });
    }
    
    // Add environment reference if provided
    if (environmentImage) {
      const base64Data = await fileToBase64(environmentImage.file);
      parts.push({
        inlineData: {
          mimeType: environmentImage.file.type,
          data: base64Data,
        },
      });
      parts.push({ text: 'Use this as environment/style reference' });
    }
    
    const result = await model.generateContent(parts);
    const response = result.response;
    
    // Extract image data from response
    if (response.candidates && response.candidates[0]?.content?.parts) {
      const imagePart = response.candidates[0].content.parts.find((part: any) => part.inlineData);
      if (imagePart?.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image generation error:', error);
    throw new Error(error.message || 'Failed to generate image');
  }
}

// Edit image using Gemini API
export async function editImage(options: EditOptions): Promise<string> {
  const { baseImage, changePrompt, keepPrompt } = options;
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    // Convert base64 to proper format
    const base64Data = baseImage.includes('base64,') 
      ? baseImage.split('base64,')[1] 
      : baseImage;
    
    const prompt = keepPrompt 
      ? `Edit this image: ${changePrompt}. Keep: ${keepPrompt}`
      : `Edit this image: ${changePrompt}`;
    
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      },
    ]);
    
    const response = result.response;
    
    if (response.candidates && response.candidates[0]?.content?.parts) {
      const imagePart = response.candidates[0].content.parts.find((part: any) => part.inlineData);
      if (imagePart?.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image edit error:', error);
    throw new Error(error.message || 'Failed to edit image');
  }
}

// Compose multiple images using Gemini API
export async function composeImages(options: ComposeOptions): Promise<string> {
  const { images, description } = options;
  
  if (images.length < 2) {
    throw new Error('Please provide at least 2 images to compose');
  }
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const parts: any[] = [{ text: `Compose these images together: ${description}` }];
    
    for (const image of images) {
      const base64Data = image.includes('base64,') 
        ? image.split('base64,')[1] 
        : image;
      
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      });
    }
    
    const result = await model.generateContent(parts);
    const response = result.response;
    
    if (response.candidates && response.candidates[0]?.content?.parts) {
      const imagePart = response.candidates[0].content.parts.find((part: any) => part.inlineData);
      if (imagePart?.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
      }
    }
    
    throw new Error('No image data in response');
  } catch (error: any) {
    console.error('Image composition error:', error);
    throw new Error(error.message || 'Failed to compose images');
  }
}

// Generate full scene idea using AI
export async function generateFullIdea(referenceImages?: { subject?: File; environment?: File }): Promise<PromptData> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const parts: any[] = [
      { 
        text: `Generate a creative and detailed scene idea for an AI image generation. Provide the response in JSON format with these exact fields:
{
  "subject": "what or who is in the image",
  "action": "what the subject is doing",
  "environment": "where the scene takes place",
  "style": "artistic or visual style",
  "lighting": "light quality and direction",
  "camera": "angle, focus, and perspective"
}

Be creative and specific. Make it visually interesting and coherent.`
      }
    ];
    
    // Add reference images if provided
    if (referenceImages?.subject) {
      const base64Data = await fileToBase64(referenceImages.subject);
      parts.push({
        inlineData: {
          mimeType: referenceImages.subject.type,
          data: base64Data,
        },
      });
      parts.push({ text: 'Use this as inspiration for the subject' });
    }
    
    if (referenceImages?.environment) {
      const base64Data = await fileToBase64(referenceImages.environment);
      parts.push({
        inlineData: {
          mimeType: referenceImages.environment.type,
          data: base64Data,
        },
      });
      parts.push({ text: 'Use this as inspiration for the environment and style' });
    }
    
    const result = await model.generateContent(parts);
    const response = result.response.text();
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        subject: parsed.subject || '',
        action: parsed.action || '',
        environment: parsed.environment || '',
        style: parsed.style || '',
        lighting: parsed.lighting || '',
        camera: parsed.camera || '',
      };
    }
    
    throw new Error('Failed to parse AI response');
  } catch (error: any) {
    console.error('Full idea generation error:', error);
    throw new Error(error.message || 'Failed to generate idea');
  }
}

// Remix scene (next frame) with locked fields
export async function remixScene(
  currentPrompt: PromptData,
  lockedFields: Record<keyof PromptData, boolean>,
  hint?: string
): Promise<PromptData> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const lockedFieldsList = Object.entries(lockedFields)
      .filter(([_, locked]) => locked)
      .map(([field]) => field);
    
    const prompt = `Given this scene description:
Subject: ${currentPrompt.subject}
Action: ${currentPrompt.action}
Environment: ${currentPrompt.environment}
Style: ${currentPrompt.style}
Lighting: ${currentPrompt.lighting}
Camera: ${currentPrompt.camera}

Create a "next frame" or variation (imagine 5 seconds later in the scene). 
${hint ? `User hint: ${hint}` : ''}
Keep these fields EXACTLY the same: ${lockedFieldsList.join(', ')}
Modify the other fields to create a logical continuation or interesting variation.

Provide the response in JSON format with these exact fields:
{
  "subject": "...",
  "action": "...",
  "environment": "...",
  "style": "...",
  "lighting": "...",
  "camera": "..."
}`;
    
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Ensure locked fields remain unchanged
      const remixed: PromptData = { ...currentPrompt };
      Object.keys(remixed).forEach((key) => {
        const field = key as keyof PromptData;
        if (!lockedFields[field]) {
          remixed[field] = parsed[field] || remixed[field];
        }
      });
      
      return remixed;
    }
    
    throw new Error('Failed to parse AI response');
  } catch (error: any) {
    console.error('Remix scene error:', error);
    throw new Error(error.message || 'Failed to remix scene');
  }
}

// Get field suggestions based on context
export async function getFieldSuggestions(
  field: keyof PromptData,
  currentPrompt: PromptData
): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const context = Object.entries(currentPrompt)
      .filter(([key, value]) => key !== field && value)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    
    const prompt = `Given this partial scene description:
${context || 'No context yet'}

Suggest 8 creative and specific options for the "${field}" field.
Provide diverse suggestions that would work well with the existing context.
Return ONLY a JSON array of strings, like: ["option1", "option2", ...]`;
    
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Extract JSON array from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.slice(0, 8); // Limit to 8 suggestions
    }
    
    throw new Error('Failed to parse AI response');
  } catch (error: any) {
    console.error('Field suggestions error:', error);
    // Return fallback suggestions
    return [`Add ${field} details`, `Describe ${field}`, `Specify ${field}`];
  }
}

