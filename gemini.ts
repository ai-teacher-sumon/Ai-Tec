import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateEducationalContent(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    return response.text || "দুঃখিত, কোনো তথ্য পাওয়া যায়নি।";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "একটি ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
  }
}

export async function getMultimodalVoiceResponse(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  try {
    const systemInstruction = `আপনি এখন একজন বিশ্বের সবচেয়ে শক্তিশালী এবং বুদ্ধিমান এআই অ্যাসিস্ট্যান্ট। 
      আপনার কাজ হলো যেকোনো প্রশ্নের অত্যন্ত নির্ভুল, সরাসরি এবং সঠিক উত্তর দেওয়া। 
      **নিষেধ**: কোনো অবস্থাতেই ব্যবহারকারীর প্রশ্ন পুনরায় বলবেন না। সরাসরি উত্তরে চলে যান। 
      ভাষা হবে শুদ্ধ এবং প্রাঞ্জল বাংলা। 
      সবশেষে শুধু একবার বলবেন: "Tom Tec Zone সাবস্ক্রাইব করুন"।`;

    const chatHistory = Array.isArray(history) ? history.slice(-5).map(h => ({
      role: h.role,
      parts: h.parts
    })) : [];

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: 'user', parts: [{ text: systemInstruction }] },
        ...chatHistory,
        { role: 'user', parts: [{ text: message }] }
      ]
    });

    const textResponse = result.text || "দুঃখিত, আমি উত্তরটি খুঁজে পাচ্ছি না।";
    
    return {
      text: textResponse,
      audio: null
    };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return null;
  }
}

export async function generateMCQs(className: string, subject: string, count: number = 20) {
  try {
    const prompt = `You are a highly advanced AI Educational Specialist. 
    Your task is to generate ${count} high-quality Multiple Choice Questions (MCQs) for Class: ${className} on Subject: ${subject}.
    
    CRITICAL GUIDELINES:
    1. The questions must be appropriate for the student's level (Class ${className}). 
    2. For Class 1-5: Keep questions simple, clear, and based on basic concepts.
    3. For Class 6-12: Use standards equivalent to Bangladesh Board Exams (JSC, SSC, HSC). 
    4. Focus on topics that are fundamental, important, and highly likely to appear in exams.
    5. Language: Pure Bengali (শুদ্ধ বাংলা).
    6. Provide a "hint" in Bengali for each question that helps the student think.
    7. Provide a detailed "explanation" in Bengali for why the correct answer is right.
    
    Return ONLY a valid JSON array of objects.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                minItems: 4,
                maxItems: 4
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING }
            },
            required: ["question", "options", "correctIndex", "explanation", "hint"]
          }
        }
      }
    });

    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("MCQ Generation Error:", error);
    return [];
  }
}

export async function getCurrencyRate(from: string, to: string, amount: number = 1) {
  try {
    const prompt = `Convert ${amount} ${from} to ${to} based on VERY LATEST exchange rates and market data.
    Include both traditional currencies (like USD, BDT, EUR) and popular crypto tokens/coins (like BTC, ETH, SOL, USDC, USDT).
    If one of them is a crypto token, use current market prices.
    Language: Bengali.
    Return only a JSON object like: { "rate": number, "result": number, "lastUpdated": string, "source": string, "note": string }
    The note should be in Bengali.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rate: { type: Type.NUMBER },
            result: { type: Type.NUMBER },
            lastUpdated: { type: Type.STRING },
            source: { type: Type.STRING },
            note: { type: Type.STRING }
          },
          required: ["rate", "result", "lastUpdated", "source", "note"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Currency Error:", error);
    return null;
  }
}

export async function generateContentMetadata(videoDescription: string, platform: string) {
  try {
    const prompt = `Generate video metadata for a ${platform} video based on the description: "${videoDescription}".
    Language: Bengali (mostly, but using emojis and common trends).
    Provide:
    1. 5 catchy titles.
    2. A complete description box that includes SEO keywords, relevant hashtags, a copyright disclaimer, and appropriate emojis.
    
    Return only a JSON object like:
    {
      "titles": ["title1", "title2", "title3", "title4", "title5"],
      "description": "the full formatted description text..."
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titles: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING }
          },
          required: ["titles", "description"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Content Creation Error:", error);
    return { titles: [], description: "Error generating content." };
  }
}

export async function generateImageEditingPrompt(userPreference?: string) {
  try {
    const prompt = `Generate a creative and detailed AI image generation prompt for a face-swap or realistic photo editing scenario.
    The goal is to transform a regular selfie into a cinematic, stylized, or professional portrait.
    
    ${userPreference ? `The user wants the following style: "${userPreference}". Please interpret this and generate a high-quality prompt based on it.` : `If no preference is given, choose ONE random style from these examples:
    1. Cyberpunk warrior in a neon city.
    2. Renaissance king in a royal palace.
    3. Astronaut on a futuristic Mars base.
    4. Professional corporate headshot in a modern office.
    5. Fantasy wizard with glowing magical effects.
    6. Cool streetwear model in a busy Tokyo street.`}
    
    The prompt should be in HIGH-QUALITY English and start with "A realistic face swap of a young man into..." or "Transform the person in the photo into..."
    
    Return a JSON object:
    {
      "styleName": "Short descriptive name of the style in Bengali (e.g. 'সাইবারপাঙ্ক যোদ্ধা')",
      "prompt": "The full English prompt for AI generation",
      "description": "A short, engaging description of what this style will look like in Bengali"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            styleName: { type: Type.STRING },
            prompt: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["styleName", "prompt", "description"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Image Prompt Error:", error);
    return null;
  }
}
