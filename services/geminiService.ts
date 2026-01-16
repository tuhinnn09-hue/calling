
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Rule, AnalysisResult } from "../types";

/**
 * Analyzes an audio recording against a set of compliance rules using Gemini.
 */
export const analyzeCallRecording = async (
  audioBase64: string,
  mimeType: string,
  rules: Rule[]
): Promise<AnalysisResult[]> => {
  // Initialize AI client with the environment variable directly.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const ruleList = rules.map(r => r.text).join("\n- ");
  const prompt = `
    Analyze the attached call recording based on the following compliance rules:
    - ${ruleList}

    For each rule, determine if it was followed. Provide a concise justification citing evidence from the audio.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { 
                type: Type.STRING,
                description: "Must be 'Yes', 'No', 'Partial', or 'N/A'"
              },
              justification: { type: Type.STRING }
            },
            required: ["question", "answer", "justification"]
          }
        }
      }
    });

    // Access the .text property directly (do not use text())
    const jsonStr = response.text;
    if (!jsonStr) return [];
    return JSON.parse(jsonStr.trim()) as AnalysisResult[];
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
