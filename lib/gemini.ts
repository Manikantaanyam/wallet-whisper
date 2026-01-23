"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default async function returnAnswer(
  prompt: string,
  systemInstrPrompt: string,
) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: systemInstrPrompt,
    },
  });
  console.log("response", response.text);

  return response.text;
}
