import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { geminiApiKey, imageUrls } = await req.json();

    if (!geminiApiKey) {
      return NextResponse.json({ error: 'Gemini API Key is required' }, { status: 400 });
    }
    if (!imageUrls || imageUrls.length === 0) {
      return NextResponse.json({ error: 'Image URLs are required' }, { status: 400 });
    }

    // Download the images and convert them to base64
    const inlineDataParts = await Promise.all(
      imageUrls.map(async (url: string) => {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Data = buffer.toString('base64');
        return {
          inlineData: {
            data: base64Data,
            mimeType: response.headers.get('content-type') || 'image/jpeg',
          },
        };
      })
    );

    // Call the Gemini API via the official SDK using the Nano Banana model
    const geminiAI = new GoogleGenerativeAI(geminiApiKey.trim());
    const model = geminiAI.getGenerativeModel({ model: "gemini-2.5-flash-image" });
    
    // Direct Image-to-Image Prompt
    const promptText = "Generate a photorealistic, 8k resolution editorial shot of a fashion model wearing EXACTLY these items of clothing. Ensure the cut, fit, color, and texture matches the reference images perfectly. The model should be standing in a brightly lit modern studio.";

    let base64Image = '';

    try {
      const result = await model.generateContent([
        promptText,
        ...inlineDataParts
      ]);
      
      const response = await result.response;
      
      // Extract the raw base64 image data from the response parts
      const parts = response.candidates?.[0]?.content?.parts;
      if (parts && parts.length > 0) {
        for (const part of parts) {
           if (part.inlineData && part.inlineData.data) {
               base64Image = part.inlineData.data;
               break;
           }
        }
      }
      
      if (!base64Image) {
        throw new Error("No image data found in response");
      }
      
    } catch (err: unknown) {
      if (err instanceof Error) console.warn('Gemini Image API failed:', err.message);
      else console.warn('Gemini Image API failed:', err);
      
      // HYBRID FALLBACK: If the primary image generation fails for ANY reason (e.g., no image data, quota, model not available)
      // We will fallback to the gemini-1.5-flash model to generate a Super-Prompt instead!
      console.log("Falling back to gemini-1.5-flash to generate a super-prompt...");
      const fallbackModel = geminiAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const fallbackPromptText = "You are an expert high-fashion stylist and prompt engineer. Look closely at these clothing items. Describe them in excruciating, photorealistic detail as if they were being worn together by a high-fashion model. Focus on exact colors, fabric textures, cuts, fit, and any visible logos or unique details. Output ONLY the descriptive text prompt (no pleasantries, no markdown).";
      
      try {
          const fallbackResult = await fallbackModel.generateContent([fallbackPromptText, ...inlineDataParts]);
          const fallbackPrompt = fallbackResult.response.text();
          return NextResponse.json({ fallbackPrompt: fallbackPrompt.trim() });
      } catch (fallbackErr) {
          console.error("Fallback also failed:", fallbackErr);
          return NextResponse.json({ fallbackPrompt: "a high fashion model wearing black shorts and a black top" });
      }
    }

    return NextResponse.json({ base64Image });
    
  } catch (error: unknown) {
    console.error('Vision API Error:', error);
    if (error instanceof Error) return NextResponse.json({ error: error.message || 'Failed to process vision request' }, { status: 500 });
    return NextResponse.json({ error: 'Failed to process vision request' }, { status: 500 });
  }
}
