
import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerationMode, AspectRatio } from "../types";

const getStylePrompt = (mode: GenerationMode, prompt: string): string => {
  switch (mode) {
    case 'logo':
      return `Create a professional, vector-style logo design for: ${prompt}. Minimalist, high contrast, centered composition, 8k resolution, clean lines.`;
    case 'photo':
      return `Create a photorealistic image of: ${prompt}. 8k resolution, highly detailed, DSLR photography, realistic lighting and textures, cinematic depth of field.`;
    case 'anime':
      return `Create a high-quality anime style illustration of: ${prompt}. Vibrant colors, detailed line work, studio anime aesthetic, 8k resolution.`;
    case 'cyberpunk':
      return `Create a cyberpunk style image of: ${prompt}. Neon lights, futuristic cityscapes, high-tech elements, dark and gritty atmosphere, vibrant neon colors, 8k resolution.`;
    case 'magic':
      return `Create a magical, fantasy style image of: ${prompt}. Ethereal glow, mystical atmosphere, spell effects, enchanted environment, dreamy and surreal, 8k resolution.`;
    case 'wallpaper':
    default:
      return `Create a breathtaking, ultra-high resolution, 8k, cinematic background image of: ${prompt}. Emphasize vibrant colors and sharp details.`;
  }
};

const getImageToImageDescription = (mode: GenerationMode): string => {
  switch (mode) {
    case 'logo': return "a professional vector-style logo";
    case 'photo': return "a photorealistic 8k photograph";
    case 'anime': return "a high-quality anime style illustration";
    case 'cyberpunk': return "a cyberpunk style masterpiece with neon aesthetics";
    case 'magic': return "a magical fantasy art piece";
    case 'wallpaper': 
    default: return "a stunning, high-resolution 8k image";
  }
};

export const generateWallpaper = async (
  prompt: string,
  mode: GenerationMode,
  aspectRatio: AspectRatio,
  referenceImage?: { data: string; mimeType: string }
): Promise<string> => {
  // Instantiate the client here to ensure the latest API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    if (referenceImage) {
      // Use gemini-2.5-flash-image for image-to-image generation
      const imagePart = {
        inlineData: {
          data: referenceImage.data,
          mimeType: referenceImage.mimeType,
        },
      };
      
      const styleDescription = getImageToImageDescription(mode);
      const textPart = {
        text: `Based on the provided image, create ${styleDescription} with the following instructions: ${prompt}. Maintain a ${aspectRatio} aspect ratio.`,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
      }
      throw new Error("No image was generated from the reference image.");

    } else {
      // Use imagen-4.0 for high-quality text-to-image generation
      const fullPrompt = getStylePrompt(mode, prompt);
      
      // Map custom ratios to Imagen supported ratios if needed, or pass directly
      // Imagen supports: "1:1", "3:4", "4:3", "9:16", "16:9"
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: aspectRatio,
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
      } else {
        throw new Error("No image was generated. The prompt may have been blocked.");
      }
    }
  } catch (error) {
    console.error("Error generating wallpaper:", error);
    if (error instanceof Error) {
        // Forward the specific error message from the API
        return Promise.reject(error.message);
    }
    return Promise.reject("An unknown error occurred while generating the wallpaper.");
  }
};
