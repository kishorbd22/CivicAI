import { ComplaintCategory } from './complaint';

// Module 1: Image Classification
export interface AIClassifyRequest {
  imageBytes: string; // Base64 encoded image content
  mimeType: string;   // e.g., 'image/jpeg' or 'image/png'
}

export interface AIClassifyResponse {
  category: ComplaintCategory;
  confidence: number; // 0-1 confidence
  tags: string[];
  imageAnalysis: string; // Brief description of what is seen in the image
}

// Module 2: Description Generator
export interface AIDescribeRequest {
  category: ComplaintCategory;
  imageAnalysis: string;
  locationDetails?: string; // Optional context about where this is
}

export interface AIDescribeResponse {
  title: string;
  description: string;
  suggestedSeverity: 'low' | 'medium' | 'high' | 'critical';
}

// Module 3: Severity Scorer
export interface AISeverityRequest {
  title: string;
  description: string;
  category: ComplaintCategory;
  imageAnalysis: string;
}

export interface AISeverityResponse {
  score: number; // 0-100 score
  label: 'low' | 'medium' | 'high' | 'critical';
  reasoning: string;
}

// Module 4: Duplicate Detector
export interface AICandidateComplaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  latitude: number;
  longitude: number;
}

export interface AIDuplicateRequest {
  title: string;
  description: string;
  category: ComplaintCategory;
  latitude: number;
  longitude: number;
  nearbyCandidates: AICandidateComplaint[];
}

export interface AIDuplicateResponse {
  isDuplicate: boolean;
  duplicateOf?: string; // id of original complaint if duplicate
  duplicateScore: number; // 0-1 similarity score
}

// Full pipeline result displayed to the citizen before final submission
export interface AIPipelineResult {
  category: ComplaintCategory;
  confidence: number;
  tags: string[];
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  severityScore: number;
  severityReasoning: string;
  isDuplicate: boolean;
  duplicateOf?: string;
  duplicateScore: number;
}
