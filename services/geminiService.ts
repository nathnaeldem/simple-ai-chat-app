import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// Initialize the API client
// Note: We create a singleton or a factory function, but here we just export a helper
// to create the chat instance.
export const createChatSession = (): Chat => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: "You are a helpful, concise, and friendly AI assistant. You use Markdown to format your responses effectively.",
    },
  });
};

export type StreamGenerator = AsyncGenerator<GenerateContentResponse, void, unknown>;
