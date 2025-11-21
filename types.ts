export interface SystemPrompt {
  id: string;
  content: string;
}

export interface GenerationResult {
  systemPromptId: string;
  output: string | null;
  timestamp: number;
  isLoading: boolean;
  error: string | null;
}

export interface ComparisonState {
  userPrompt: string;
  systemPrompts: SystemPrompt[];
  results: Record<string, GenerationResult>;
}