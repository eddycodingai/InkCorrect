
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from "../types";

const API_KEY = process.env.API_KEY || '';

export const analyzeTextOrImage = async (
  input: string, 
  mode: 'text' | 'image'
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `
    You are a professional linguist specializing in Chinese and English. 
    Your task is to analyze text (provided as raw text or an image of handwriting). 
    1. If the input is an image, transcribe it accurately first.
    2. Identify all spelling, grammar, and punctuation errors.
    3. For each error, provide the original text, a suggestion, an explanation (in the language of the error or bilingual), and the character-based start and end indices in the transcribed text.
    4. Provide overall feedback on the writing.
    5. Return the result in the specified JSON format.
    Important: Indices must be accurate relative to the transcribed text.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      transcribedText: { type: Type.STRING, description: 'The full transcribed text if image, or same as input if text.' },
      language: { type: Type.STRING, enum: ['chinese', 'english', 'mixed'] },
      errors: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            explanation: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['spelling', 'grammar', 'punctuation'] },
            startIndex: { type: Type.INTEGER },
            endIndex: { type: Type.INTEGER },
          },
          required: ['original', 'suggestion', 'explanation', 'type', 'startIndex', 'endIndex']
        }
      },
      overallFeedback: { type: Type.STRING }
    },
    required: ['transcribedText', 'language', 'errors', 'overallFeedback']
  };

  const contents = mode === 'image' 
    ? {
        parts: [
          { text: "Analyze this handwritten text for errors." },
          { inlineData: { mimeType: 'image/jpeg', data: input.split(',')[1] } }
        ]
      }
    : "Analyze this text for errors: " + input;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: typeof contents === 'string' ? contents : contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema,
    },
  });

  const resultStr = response.text;
  if (!resultStr) throw new Error("No response from AI");
  
  return JSON.parse(resultStr) as AnalysisResult;
};
