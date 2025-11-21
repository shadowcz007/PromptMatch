import { GoogleGenAI } from "@google/genai";

// Initialize the client with the API key from the environment
// Note: This assumes process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates content using Gemini 2.5 Flash.
 * 
 * @param userPrompt The main instruction from the user.
 * @param systemInstruction The specific persona or context for this generation.
 * @returns The generated text.
 */
export const generateResponse = async (
  userPrompt: string,
  systemInstruction: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        // Setting a reasonable temperature for creative but controlled output
        temperature: 0.7, 
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(error instanceof Error ? error.message : "Unknown error occurred during generation");
  }
};