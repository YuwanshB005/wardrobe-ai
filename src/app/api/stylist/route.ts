import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { occasion, weather, vibe } = body;

    if (!occasion || !weather) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Fetch only the authenticated user's wardrobe
    const items = await prisma.clothingItem.findMany({
      where: { userId: payload.userId },
    });
    
    if (items.length < 3) {
      return NextResponse.json({ error: 'Not enough clothing items in closet to build outfits.' }, { status: 400 });
    }

    // 1b. Fetch user's style profile for personalized recommendations
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { styleProfile: true },
    });
    let styleProfileContext = '';
    if (user?.styleProfile) {
      try {
        const sp = JSON.parse(user.styleProfile);
        styleProfileContext = `
USER STYLE PROFILE:
- Gender: ${sp.gender || 'Not specified'}
- Age Range: ${sp.ageRange || 'Not specified'}
- Body Type: ${sp.bodyType || 'Not specified'}
- Style Archetype: ${sp.styleArchetype || 'Not specified'}
- Favorite Color Palette: ${sp.colorPalette || 'Not specified'}
- Preferred Fit: ${sp.preferredFit || 'Not specified'}
- Fashion Priority: ${sp.fashionPriority || 'Not specified'}
- Typical Occasions: ${Array.isArray(sp.typicalOccasions) ? sp.typicalOccasions.join(', ') : 'Not specified'}
- Climate: ${sp.climate || 'Not specified'}
- Items to AVOID: ${Array.isArray(sp.avoidList) ? sp.avoidList.join(', ') : 'None'}

IMPORTANT: Respect the user's style profile. Prioritize their preferred fit, color palette, and style archetype. NEVER include items that match their "avoid" list.`;
      } catch { /* ignore parse errors */ }
    }

    // Prepare wardrobe data for LLM
    const wardrobeData = items.map(item => ({
      id: item.id,
      category: item.category,
      subcategory: item.subcategory || 'unknown',
      colors: item.colors,
      formality: item.formality || 'casual'
    }));

    // 2. Call Gemini API
    const geminiAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    const model = geminiAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const prompt = `You are an expert personal fashion stylist. I have provided you with a JSON array of clothing items available in a user's digital closet.
${styleProfileContext}
USER CONTEXT:
- Occasion: ${occasion}
- Weather: ${weather}
- Style Vibe: ${vibe || 'Any (Use your best judgment based on the occasion and the user\'s style profile)'}

WARDROBE:
${JSON.stringify(wardrobeData, null, 2)}

TASK:
Create exactly 3 distinct, stylish outfits using ONLY the item IDs from the provided wardrobe.
- An outfit MUST have at least a "top" and a "bottom" OR a "one_piece".
- An outfit MUST have "footwear".
- You can optionally add "outerwear" or "accessory" if it fits the weather/vibe.
- Do not use the same exact combination of items across the 3 outfits.
- Write a short "stylistNotes" for each outfit explaining why it works perfectly for the occasion, weather, vibe, AND the user's personal style profile.

Return ONLY a valid JSON array of exactly 3 objects (no markdown, no code blocks, no backticks). Schema for each object:
{
  "occasion": "Give this specific outfit a catchy name (e.g. 'Cozy Autumn Brunch')",
  "stylistNotes": "Your reasoning here...",
  "itemIds": ["id1", "id2", "id3"]
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean JSON response
    const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    let generatedOutfits;
    try {
      generatedOutfits = JSON.parse(cleanJson);
    } catch {
      console.error('Failed to parse Gemini output:', cleanJson);
      throw new Error('AI returned invalid format.');
    }

    if (!Array.isArray(generatedOutfits) || generatedOutfits.length === 0) {
      throw new Error('AI did not return valid outfits.');
    }

    // 3. Map returned itemIds back to full items for the frontend
    const finalOutfits = generatedOutfits.map((outfit: { occasion: string; stylistNotes: string; itemIds: string[] }) => {
      const outfitItems = outfit.itemIds.map((id: string) => {
        return items.find(i => i.id === id);
      }).filter(Boolean);

      return {
        occasion: outfit.occasion,
        stylistNotes: outfit.stylistNotes,
        items: outfitItems,
      };
    });

    return NextResponse.json({ outfits: finalOutfits });

  } catch (error: unknown) {
    console.error('Stylist API Error:', error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
