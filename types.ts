
export interface Rule {
  id: string;
  text: string;
}

export interface AnalysisResult {
  question: string;
  answer: 'Yes' | 'No' | 'Partial' | 'N/A';
  justification: string;
  timestamp?: string;
}

export interface CallRecord {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  results?: AnalysisResult[];
  error?: string;
  processedAt?: string;
}

export type TabType = 'dashboard' | 'rules' | 'upload' | 'results';
