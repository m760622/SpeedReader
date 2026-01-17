import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API Key missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const extractTextFromImage = async (base64Image: string, mimeType: string = "image/jpeg"): Promise<string> => {
  try {
    const ai = getClient();
    
    // We use gemini-3-flash-preview as it supports multimodal input and is efficient for text extraction
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: "Extract all the text from this image exactly as it appears. Detect the language automatically. Do not add any markdown formatting or commentary. Just return the raw text."
          }
        ]
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini OCR Error:", error);
    throw error;
  }
};
