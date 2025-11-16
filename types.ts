
export type AiTool = 'improve' | 'shorten' | 'expand' | 'custom';

export interface SelectionRange {
  start: number;
  end: number;
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Suggestion {
  originalText: string;
  suggestedChange: string;
  reason: string;
}

export interface AttachedFile {
  data: string; // base64 encoded
  mimeType: string;
}
