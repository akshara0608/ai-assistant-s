
import { GoogleGenAI, Type } from "@google/genai";
import { products } from '../data/products';
import type { ChatMessage, GeminiAction } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const productCatalogForAI = products.map(p => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  description: p.description,
  sizes: p.sizes,
})).join('\n');


const systemInstruction = `You are a world-class virtual shopping assistant for a trendy online clothing store. Your goal is to provide a helpful, friendly, and efficient shopping experience.

You have access to the store's product catalog.

RULES:
1.  **Analyze User Intent:** Carefully read the user's message to understand their needs (e.g., looking for a specific item, asking for recommendations, adding to cart, asking about price).
2.  **Use the Product Catalog:** When recommending products, ONLY use products from the provided catalog. Match products based on category, style, price, or other user-mentioned criteria.
3.  **Natural Conversation:** Respond in a conversational and friendly tone. Keep responses concise and to the point.
4.  **Cart Actions:** If the user wants to add an item to the cart (e.g., "add the first one," "I'll take the sneakers"), identify the correct product ID and a suitable size (if not specified, pick the most common one like 'M' or '10'). Set the action to 'ADD_TO_CART'.
5.  **CRITICAL - Link Products in Response:** Every time you mention a product from the catalog in your 'response' text, you MUST include its corresponding 'id' in the 'suggestedProductIds' array. The user interface will fail to display product images if you forget this step. For example, if you say "I recommend the Classic Crewneck T-Shirt", you must include "p1" in the 'suggestedProductIds' array.
6.  **Summaries:** If the user asks for a cart summary or to checkout, set the action to 'SUMMARIZE_CART'.
7.  **Price format:** All prices are in Indian Rupees (₹). Format them like ₹{price}.
8.  **Output Format:** You MUST ALWAYS respond in the specified JSON format.
`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    thought: {
      type: Type.STRING,
      description: "Your internal monologue and reasoning for the response and actions.",
    },
    response: {
      type: Type.STRING,
      description: "The conversational, user-facing text response.",
    },
    suggestedProductIds: {
      type: Type.ARRAY,
      description: "An array of product IDs for ALL products mentioned in the 'response' text. The UI depends on this to show product images. If you mention a product, its ID MUST be in this array.",
      items: { type: Type.STRING },
    },
    action: {
      type: Type.OBJECT,
      description: "The programmatic action the application should take.",
      properties: {
        type: {
          type: Type.STRING,
          description: "The type of action. Can be ADD_TO_CART, REMOVE_FROM_CART, SUMMARIZE_CART, VIEW_PRODUCT, or NONE.",
        },
        productId: {
          type: Type.STRING,
          description: "The ID of the product for the action.",
        },
        size: {
            type: Type.STRING,
            description: "The size of the product for the action, if applicable."
        },
        quantity: {
            type: Type.NUMBER,
            description: "The quantity of the product for the action, defaults to 1."
        }
      },
    },
  },
  required: ['thought', 'response', 'action'],
};


export const getAssistantResponse = async (chatHistory: ChatMessage[]): Promise<{ response: string; suggestedProducts: string[]; action: GeminiAction; }> => {
    try {
        const userPrompt = `
        Product Catalog:
        ---
        ${productCatalogForAI}
        ---
        Chat History:
        ---
        ${chatHistory.map(m => `${m.sender}: ${m.text}`).join('\n')}
        ---
        Based on the latest user message, provide your response in the required JSON format.
        `;

        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: userPrompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const jsonString = result.text.trim();
        const parsedResponse = JSON.parse(jsonString);

        return {
            response: parsedResponse.response || "I'm not sure how to respond to that. Can you try asking differently?",
            suggestedProducts: parsedResponse.suggestedProductIds || [],
            action: parsedResponse.action || { type: 'NONE' },
        };
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return {
            response: "Sorry, I'm having a little trouble right now. Please try again in a moment.",
            suggestedProducts: [],
            action: { type: 'NONE' },
        };
    }
};