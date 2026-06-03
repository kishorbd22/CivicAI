import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API with a placeholder for the API key
// To use this, add VITE_GEMINI_API_KEY to your .env file
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export const generateIssueSummary = async (description: string): Promise<string> => {
  if (!apiKey) {
    console.warn('No Gemini API key found. Using simulated response.');
    return [
      `• Broken/wrong: Issue requires maintenance`,
      `• Started: Not explicitly mentioned`,
      `• Affected: General public in the area`
    ].join('\n');
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Extract key details from this issue report:
- What is broken/wrong?
- When did it start? (if mentioned)
- Who is affected? (if mentioned)

Description: ${description}

Answer in bullet points, very short.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return 'Failed to generate AI summary. Please check your API key and connection.';
  }
};
