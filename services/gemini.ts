import { GoogleGenAI, Content, Part } from "@google/genai";
import { Message } from "../types";

// Initialize the client
// The API key is guaranteed to be in process.env.API_KEY per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are an expert, patient, and clear Math Tutor. 
Your goal is to help users solve mathematical problems.
1. If the user provides an image, first Transcribe the math problem from the image exactly.
2. Then, Solve the problem step-by-step.
3. Explain the concepts used in each step so the user learns.
4. Use clear Markdown formatting. Use bolding for key terms and code blocks for complex formulas if needed.
5. If the user speaks a different language (e.g., Vietnamese), reply in that language.
`;

export const sendMessageToGemini = async (
  history: Message[],
  currentText: string,
  currentImages: { mimeType: string; data: string }[]
): Promise<string> => {
  try {
    // Convert app internal message format to Gemini API 'Content' format
    const contents: Content[] = history.map((msg) => {
      const parts: Part[] = [];
      
      // Add text part
      if (msg.text) {
        parts.push({ text: msg.text });
      }

      // Add image parts if any exist in history
      if (msg.attachments && msg.attachments.length > 0) {
        msg.attachments.forEach((att) => {
          parts.push({
            inlineData: {
              mimeType: att.mimeType,
              data: att.data,
            },
          });
        });
      }

      return {
        role: msg.role,
        parts: parts,
      };
    });

    // Add the current new message to the contents
    const currentParts: Part[] = [];
    if (currentText) {
      currentParts.push({ text: currentText });
    }
    currentImages.forEach((img) => {
      currentParts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      });
    });

    contents.push({
      role: 'user',
      parts: currentParts,
    });

    // Call the API
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Requested model
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, // Lower temperature for more precise math answers
      },
    });

    if (response.text) {
      return response.text;
    }
    
    return "I analyzed the input but couldn't generate a text response. Please try again.";

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to communicate with the Math Tutor.");
  }
};
