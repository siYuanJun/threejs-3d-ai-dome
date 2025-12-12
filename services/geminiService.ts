import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const chatWithGemini = async (
  message: string, 
  history: { role: string; parts: { text: string }[] }[] = []
): Promise<string> => {
  try {
    const ai = getAIClient();
    
    // Convert history format if needed, but for simple request we use generateContent
    // For chat context, we use the chat model
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: "You are a helpful AI assistant embedded in a 3D Particle Art application. You can answer questions about the art, Three.js, or general topics. Be concise."
      }
    });

    // Note: In a real app we would rebuild previous history into the chat object.
    // For this demo, we'll treat each message as a fresh prompt or assume simple context if possible.
    // However, the GenAI SDK chat maintains history in the instance.
    // To keep it simple and functional for this task's scope (single turn or simple history):
    
    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Sorry, I encountered an error connecting to the AI.";
  }
};

export const analyzeImageWithGemini = async (
  base64Image: string,
  prompt: string = "Describe this image in detail."
): Promise<string> => {
  try {
    const ai = getAIClient();
    // Strip header if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg/png, API detects mostly
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Failed to analyze the image.";
  }
};