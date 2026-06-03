import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Fetch a configured Gemini model instance
 */
export function getGeminiModel(modelName: 'gemini-1.5-flash' | 'gemini-1.5-pro' = 'gemini-1.5-flash') {
  if (!genAI) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment variables.');
  }
  return genAI.getGenerativeModel({ model: modelName });
}

/**
 * Robust JSON extraction utility.
 * Cleans markdown fence blocks (e.g. ```json ... ```) that models sometimes return.
 */
export function extractJsonFromResponse<T>(responseText: string): T {
  let cleaned = responseText.trim();
  
  // Remove starting ```json or ```
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
  }
  
  // Remove ending ```
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/\s*```$/i, '');
  }
  
  cleaned = cleaned.trim();
  
  try {
    return JSON.parse(cleaned) as T;
  } catch (error) {
    console.error('Failed to parse Gemini response as JSON. Original response:', responseText);
    throw new Error('Invalid JSON format returned from Gemini model.');
  }
}
