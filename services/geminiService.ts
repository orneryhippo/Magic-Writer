import { GoogleGenAI, Type } from "@google/genai";
import type { AiTool, AttachedFile, Suggestion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function generateInitialContent(prompt: string, file: AttachedFile | null): Promise<string> {
  const model = 'gemini-2.5-pro';
  // FIX: Explicitly type `parts` to allow both text and inlineData objects.
  // TypeScript inferred the type as `Array<{ text: string }>`, causing an error on `parts.unshift`.
  const parts: ({ text: string; } | { inlineData: { data: string; mimeType: string; }; })[] = [{ text: prompt }];

  if (file) {
    parts.unshift({
      inlineData: {
        data: file.data,
        mimeType: file.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts }
  });

  return response.text;
}

export async function iterateOnText(selectedText: string, fullContext: string, tool: AiTool, customInstruction?: string): Promise<string> {
  const model = 'gemini-flash-latest';
  
  let instruction = '';
  switch(tool) {
    case 'improve':
      instruction = "Improve the writing of the selected portion. Make it clearer, more concise, and more engaging. Fix any grammatical errors or awkward phrasing.";
      break;
    case 'shorten':
      instruction = "Shorten the selected portion. Keep the core meaning but make it more concise.";
      break;
    case 'expand':
      instruction = "Expand on the selected portion. Add more detail, explanation, or examples to flesh it out.";
      break;
    case 'custom':
      instruction = customInstruction || "Rewrite the selected portion based on user's request.";
      break;
  }
  
  const prompt = `You are an expert writing assistant. Given the full text below, rewrite ONLY the selected portion based on the provided instruction. Return ONLY the rewritten text for the selected portion, with no extra commentary or markdown formatting.

---
INSTRUCTION:
${instruction}
---
FULL TEXT:
${fullContext}
---
SELECTED PORTION TO REWRITE:
${selectedText}
---

REWRITTEN PORTION:`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text.trim();
}

export async function getProactiveSuggestions(fullText: string): Promise<Suggestion[]> {
  const model = 'gemini-flash-latest';
  const prompt = `You are an expert writing editor. Analyze the following text and identify up to 3 specific sentences or short paragraphs that could be improved. For each one, provide the original text, a suggested replacement, and a brief, one-sentence reason for the change (e.g., "Improves clarity", "More concise phrasing", "Stronger word choice"). Return the output as a valid JSON array.`;
  
  const response = await ai.models.generateContent({
    model,
    contents: [{text: prompt}, {text: fullText}],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            originalText: {
              type: Type.STRING,
              description: "The exact original text from the document to be replaced."
            },
            suggestedChange: {
              type: Type.STRING,
              description: "The improved version of the text."
            },
            reason: {
              type: Type.STRING,
              description: "A brief, one-sentence reason for the suggestion."
            }
          },
          required: ["originalText", "suggestedChange", "reason"]
        }
      }
    }
  });
  
  try {
    const jsonText = response.text;
    const suggestions = JSON.parse(jsonText);
    return suggestions as Suggestion[];
  } catch(error) {
    console.error("Error parsing suggestions JSON:", error);
    return [];
  }
}