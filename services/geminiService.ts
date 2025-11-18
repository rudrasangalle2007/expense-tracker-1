import { GoogleGenAI, Type } from "@google/genai";
import { Category } from "../types";

// FIX: Initialize GoogleGenAI client directly with the API key from environment variables as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function suggestCategoryForTransaction(description: string, categories: Category[]): Promise<string | null> {
    // FIX: Removed redundant API_KEY check. The try/catch block will handle errors if the key is missing or invalid.
    const model = 'gemini-2.5-flash';

    const prompt = `
        Based on the following transaction description, suggest the most appropriate category ID from the provided list.
        Description: "${description}"
        
        Available Categories (with IDs):
        ${categories.map(c => `- ${c.name} (ID: ${c.id})`).join('\n')}

        Return ONLY the JSON object with the suggested category ID.
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        categoryId: {
                            type: Type.STRING,
                            description: "The ID of the most relevant category."
                        }
                    },
                    required: ["categoryId"]
                }
            }
        });

        const text = response.text.trim();
        const result = JSON.parse(text);

        if (result && result.categoryId && categories.some(c => c.id === result.categoryId)) {
            return result.categoryId;
        }

        return null;

    } catch (error) {
        console.error("Error fetching category suggestion from Gemini:", error);
        return null;
    }
}
