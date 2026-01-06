
import { AnalysisResult } from "../types";

// Ollama configuration
// @ts-ignore - process.env is defined by Vite
const OLLAMA_BASE_URL = (process.env.OLLAMA_BASE_URL as string | undefined) || 'http://192.168.101.112:11434';
// @ts-ignore - process.env is defined by Vite
const TEXT_MODEL = (process.env.OLLAMA_TEXT_MODEL as string | undefined) || 'qwen2.5:latest';
// @ts-ignore - process.env is defined by Vite
const VISION_MODEL = (process.env.OLLAMA_VISION_MODEL as string | undefined) || 'llama3.2-vision:latest';

/**
 * Call Ollama API for text generation
 */
async function callOllama(prompt: string, model: string = TEXT_MODEL): Promise<string> {
  try {
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 1 minute timeout for text
    
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.3, // Lower temperature for more consistent, accurate results
            top_p: 0.9,
            num_predict: 2000, // Limit response length for faster processing
          }
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data.response || '';
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout. The text analysis is taking too long. Check your Ollama server.');
      }
      throw error;
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      // Check for specific error types
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error(`Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Please ensure:
1. Ollama is running on that server
2. The server is accessible from your network
3. Firewall allows connections on port 11434
4. If using a remote server, CORS is properly configured`);
      }
      throw new Error(`Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Network error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Call Ollama API for vision (image analysis)
 * Uses /api/chat endpoint which is the correct format for vision models
 */
async function callOllamaVision(imageBase64: string, prompt: string, model: string = VISION_MODEL): Promise<string> {
  try {
    // Remove data URL prefix if present
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minute timeout
    
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'user',
              content: prompt,
              images: [base64Data]
            }
          ],
          stream: false,
          options: {
            temperature: 0.3,
            top_p: 0.9,
            num_predict: 2000, // Limit response length for faster processing
          }
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data.message?.content || data.response || '';
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout. The image analysis is taking too long. Try a smaller image or check your Ollama server.');
      }
      throw error;
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      // Check for specific error types
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error(`Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Please ensure:
1. Ollama is running on that server
2. The server is accessible from your network
3. Firewall allows connections on port 11434
4. If using a remote server, CORS is properly configured`);
      }
      throw new Error(`Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Network error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Parse JSON response from LLM, handling potential markdown code blocks
 */
function parseJSONResponse(response: string): any {
  // Remove markdown code blocks if present
  const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonString = jsonMatch ? jsonMatch[1] : response.trim();
  
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    // Try to extract JSON from the response
    const jsonStart = jsonString.indexOf('{');
    const jsonEnd = jsonString.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      try {
        return JSON.parse(jsonString.substring(jsonStart, jsonEnd + 1));
      } catch (e) {
        throw new Error('Failed to parse JSON response from Ollama: ' + jsonString.substring(0, 200));
      }
    }
    throw new Error('Invalid JSON response from Ollama: ' + jsonString.substring(0, 200));
  }
}

/**
 * Analyze text or image using Ollama
 */
export const analyzeTextOrImage = async (
  input: string,
  mode: 'text' | 'image'
): Promise<AnalysisResult> => {
  // Optimized, shorter prompt for faster processing
  const systemPrompt = mode === 'image' 
    ? `Transcribe the handwritten text in this image, then analyze it for errors. Return JSON only:
{
  "transcribedText": "transcribed text",
  "language": "chinese" | "english" | "mixed",
  "errors": [{"original": "text", "suggestion": "correction", "explanation": "why", "type": "spelling"|"grammar"|"punctuation", "startIndex": 0, "endIndex": 4}],
  "overallFeedback": "brief feedback"
}`
    : `Analyze this text for errors. Return JSON only:
{
  "transcribedText": "same as input",
  "language": "chinese" | "english" | "mixed",
  "errors": [{"original": "text", "suggestion": "correction", "explanation": "why", "type": "spelling"|"grammar"|"punctuation", "startIndex": 0, "endIndex": 4}],
  "overallFeedback": "brief feedback"
}`;

  let llmResponse: string;

  if (mode === 'image') {
    llmResponse = await callOllamaVision(input, systemPrompt, VISION_MODEL);
  } else {
    const text = input.trim();
    if (!text) {
      throw new Error('Text input is empty');
    }
    
    const textPrompt = `${systemPrompt}\n\nText: ${text}`;
    llmResponse = await callOllama(textPrompt, TEXT_MODEL);
  }

  // Parse the JSON response
  const parsed = parseJSONResponse(llmResponse);

  // Validate and transform the response
  if (!parsed.transcribedText || !parsed.language || !Array.isArray(parsed.errors) || !parsed.overallFeedback) {
    throw new Error('Invalid response format from Ollama. Expected: {transcribedText, language, errors[], overallFeedback}');
  }

  // Validate error items
  const errors = parsed.errors.map((error: any, index: number) => {
    if (!error.original || !error.suggestion || !error.explanation || !error.type || 
        typeof error.startIndex !== 'number' || typeof error.endIndex !== 'number') {
      throw new Error(`Invalid error item at index ${index}. Required fields: original, suggestion, explanation, type, startIndex, endIndex`);
    }
    
    if (!['spelling', 'grammar', 'punctuation'].includes(error.type)) {
      throw new Error(`Invalid error type at index ${index}: ${error.type}. Must be one of: spelling, grammar, punctuation`);
    }

    return {
      original: String(error.original),
      suggestion: String(error.suggestion),
      explanation: String(error.explanation),
      type: error.type as 'spelling' | 'grammar' | 'punctuation',
      startIndex: Number(error.startIndex),
      endIndex: Number(error.endIndex),
    };
  });

  // Validate language
  if (!['chinese', 'english', 'mixed'].includes(parsed.language)) {
    throw new Error(`Invalid language: ${parsed.language}. Must be one of: chinese, english, mixed`);
  }

  return {
    transcribedText: String(parsed.transcribedText),
    language: parsed.language as 'chinese' | 'english' | 'mixed',
    errors,
    overallFeedback: String(parsed.overallFeedback),
  };
};

