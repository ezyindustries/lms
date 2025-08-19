export interface AiMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  type: 'text' | 'code' | 'pdf_analysis' | 'quiz_help' | 'study_suggestion';
  citationSources?: string;
  createdAt: Date;
  metadata?: Record<string, any>;
}

export interface AiConversation {
  id: string;
  title: string;
  context: string;
  courseId?: string;
  messages: AiMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AiResponse {
  message: string;
  conversationId: string;
  messageId: string;
  type: 'text' | 'code' | 'pdf_analysis' | 'quiz_help' | 'study_suggestion';
  sources?: string[];
  confidence?: number;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
  timestamp: Date;
}

export interface AskAiRequest {
  message: string;
  conversationId?: string;
  courseId?: string;
  type?: 'text' | 'code' | 'pdf_analysis' | 'quiz_help' | 'study_suggestion';
  context?: Record<string, any>;
  includeCourseContext?: boolean;
}

export interface QuizHelpRequest {
  quizId: string;
  question: string;
  helpType: 'hint' | 'explanation' | 'concept_review' | 'similar_examples';
  studentAnswer?: string;
  context?: Record<string, any>;
}

export interface QuizHelpResponse {
  response: string;
  helpType: 'hint' | 'explanation' | 'concept_review' | 'similar_examples';
  relatedConcepts?: string[];
  studyMaterials?: {
    title: string;
    type: 'lesson' | 'document' | 'video';
    url?: string;
  }[];
  confidence: number;
}

export interface CodeReviewRequest {
  code: string;
  language: 'javascript' | 'typescript' | 'python' | 'java' | 'csharp' | 'cpp' | 'go' | 'rust' | 'php' | 'ruby' | 'other';
  reviewType: 'general' | 'security' | 'performance' | 'best_practices' | 'bug_detection' | 'code_style';
  focusAreas?: string;
  context?: Record<string, any>;
}

export interface CodeReviewResponse {
  assessment: string;
  issues: {
    severity: 'low' | 'medium' | 'high' | 'critical';
    type: string;
    description: string;
    lineNumber?: number;
    suggestion: string;
  }[];
  strengths: string[];
  suggestions: {
    category: string;
    description: string;
    example?: string;
  }[];
  improvedCode?: string;
  qualityScore: number;
}

export interface StudySuggestion {
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number;
  resources?: {
    type: 'lesson' | 'quiz' | 'document' | 'video' | 'external';
    title: string;
    url?: string;
    description?: string;
  }[];
  priority: number;
}

export interface StudySuggestionsResponse {
  course: {
    id: string;
    title: string;
    progress: number;
  };
  analysis: {
    strengths: string[];
    weaknesses: string[];
    overallProgress: number;
    recommendedFocus: string;
  };
  suggestions: StudySuggestion[];
  schedule: {
    dailyMinutes: number;
    weeklyGoals: string[];
    priorityOrder: string[];
  };
  generatedAt: Date;
}

export interface AiUsageStats {
  totalCost: number;
  totalTokens: number;
  usageByType: Record<string, { cost: number; tokens: number }>;
}

export interface MessageFeedback {
  type: 'thumbs_up' | 'thumbs_down' | 'helpful' | 'not_helpful' | 'accurate' | 'inaccurate';
  comment?: string;
  rating?: number;
}