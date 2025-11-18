
export interface Wallpaper {
  id: string;
  url: string;
  prompt: string;
  aspectRatio?: AspectRatio;
}

export type GenerationMode = 'wallpaper' | 'logo' | 'photo' | 'anime' | 'cyberpunk' | 'magic';

export type AspectRatio = '9:16' | '3:4' | '1:1' | '16:9';
