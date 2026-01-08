
import { GoogleGenAI } from "@google/genai";

export const getGeminiHint = async (word: string): Promise<string> => {
  if (!process.env.API_KEY) return "AI Hint unavailable (No API Key)";

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Give a short, one-sentence hint for someone playing a '30 Seconds' game. The word they need to guess is "${word}". Do NOT use the word "${word}" or any part of it in your hint. Make it clever and fun.`,
      config: {
        maxOutputTokens: 60,
        temperature: 0.8,
      },
    });

    return response.text || "No hint found.";
  } catch (error) {
    console.error("Gemini Hint Error:", error);
    return "Failed to get hint.";
  }
};
