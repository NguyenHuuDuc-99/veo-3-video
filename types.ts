
export interface VeoPrompt {
  englishPrompt: string;
  vietnameseExplanation: string;
  structure: {
    subject: string;
    action: string;
    cameraMovement: string;
    lighting: string;
    technical: string;
  };
}

export interface GenerationState {
  isGeneratingPrompt: boolean;
  isGeneratingVideo: boolean;
  error: string | null;
  videoUrl: string | null;
  currentPrompt: VeoPrompt | null;
  statusMessage: string;
}

export interface VideoHistoryItem {
  id: string;
  prompt: VeoPrompt;
  videoUrl: string;
  timestamp: number;
}
