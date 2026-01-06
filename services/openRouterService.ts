
import { AnalysisResult } from "../types";

// OpenRouter configuration
// @ts-ignore - process.env is defined by Vite
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY as string | undefined;
// @ts-ignore - process.env is defined by Vite
const TEXT_MODEL = (process.env.OPENROUTER_TEXT_MODEL as string | undefined) || 'qwen/qwen-2.5-7b-instruct';
// @ts-ignore - process.env is defined by Vite
const VISION_MODEL = (process.env.OPENROUTER_VISION_MODEL as string | undefined) || 'google/gemini-2.0-flash-exp:free';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

/**
 * Call OpenRouter API for text or vision analysis
 */
async function callOpenRouter(
  prompt: string,
  model: string,
  imageBase64?: string
): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key is not set. Please set OPENROUTER_API_KEY in your environment variables.');
  }

  try {
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minute timeout
    
    try {
      const messages: any[] = [
        {
          role: 'user',
          content: []
        }
      ];

      // Add text content
      messages[0].content.push({
        type: 'text',
        text: prompt
      });

      // Add image if provided
      if (imageBase64) {
        // Remove data URL prefix if present
        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        // Detect MIME type
        const mimeType = imageBase64.startsWith('data:image/') 
          ? imageBase64.match(/data:image\/(\w+);base64/)?.[1] || 'jpeg'
          : 'jpeg';
        
        messages[0].content.push({
          type: 'image_url',
          image_url: {
            url: `data:image/${mimeType};base64,${base64Data}`
          }
        });
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      };
      
      // Add optional headers if window is available (browser context)
      if (typeof window !== 'undefined') {
        headers['HTTP-Referer'] = window.location.origin;
        headers['X-Title'] = 'InkCorrect';
      }

      const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: headers,
        signal: controller.signal,
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.3,
          max_tokens: 2000,
          response_format: { type: 'json_object' }, // Force JSON response
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error?.message || errorData.message || errorMessage;
        } catch {
          // If JSON parsing fails, try to get text
          try {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          } catch {
            // If both fail, use status code
          }
        }
        
        if (response.status === 401) {
          throw new Error('Invalid OpenRouter API key. Please check your OPENROUTER_API_KEY.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later or upgrade your OpenRouter plan.');
        } else if (response.status === 402) {
          throw new Error('Insufficient credits. Please add credits to your OpenRouter account.');
        }
        
        throw new Error(`OpenRouter API error: ${errorMessage}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) {
        throw new Error('No response content from OpenRouter API');
      }

      return content;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout. The analysis is taking too long. Please try again.');
      }
      throw error;
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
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
        throw new Error('Failed to parse JSON response from OpenRouter: ' + jsonString.substring(0, 200));
      }
    }
    throw new Error('Invalid JSON response from OpenRouter: ' + jsonString.substring(0, 200));
  }
}

/**
 * Analyze text or image using OpenRouter
 */
export const analyzeTextOrImage = async (
  input: string,
  mode: 'text' | 'image'
): Promise<AnalysisResult> => {
  // Optimized prompt for JSON response
  const systemPrompt = mode === 'image' 
    ? `You are a professional linguist. Transcribe the handwritten text in this image, then analyze it for errors. Return ONLY valid JSON (no markdown, no extra text):
{
  "transcribedText": "transcribed text",
  "language": "chinese" | "english" | "mixed",
  "errors": [{"original": "text", "suggestion": "correction", "explanation": "why", "type": "spelling"|"grammar"|"punctuation", "startIndex": 0, "endIndex": 4}],
  "overallFeedback": "brief feedback"
}`
    : `You are a professional linguist. Analyze this text for errors. Return ONLY valid JSON (no markdown, no extra text):
{
  "transcribedText": "same as input",
  "language": "chinese" | "english" | "mixed",
  "errors": [{"original": "text", "suggestion": "correction", "explanation": "why", "type": "spelling"|"grammar"|"punctuation", "startIndex": 0, "endIndex": 4}],
  "overallFeedback": "brief feedback"
}`;

  let llmResponse: string;

  if (mode === 'image') {
    llmResponse = await callOpenRouter(systemPrompt, VISION_MODEL, input);
  } else {
    const text = input.trim();
    if (!text) {
      throw new Error('Text input is empty');
    }
    
    const textPrompt = `${systemPrompt}\n\nText: ${text}`;
    llmResponse = await callOpenRouter(textPrompt, TEXT_MODEL);
  }

  // Parse the JSON response
  const parsed = parseJSONResponse(llmResponse);

  // Validate and transform the response
  if (!parsed.transcribedText || !parsed.language || !Array.isArray(parsed.errors) || !parsed.overallFeedback) {
    throw new Error('Invalid response format from OpenRouter. Expected: {transcribedText, language, errors[], overallFeedback}');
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

