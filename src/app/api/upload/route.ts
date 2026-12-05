import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


export async function POST(req: Request) {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 1. Convert file to base64 for upload
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = `data:${file.type};base64,${buffer.toString('base64')}`;

    // 2. Upload to Cloudinary + apply Pixelz background removal via URL transformation
    let imageUrl: string;
    let rawUrl: string;
    try {
      const uploadResponse = await cloudinary.uploader.upload(base64Image, {
        folder: 'wardrobe_ai',
      });
      rawUrl = uploadResponse.secure_url;
      // Apply Cloudinary AI background removal via URL transformation
      imageUrl = rawUrl.replace('/upload/', '/upload/e_background_removal/');
      console.log('Cloudinary upload success:', rawUrl);
      console.log('With bg removal URL:', imageUrl);
    } catch (cloudErr) {
      console.error('Cloudinary upload error:', cloudErr);
      return NextResponse.json({ error: 'Cloudinary upload failed' }, { status: 500 });
    }

    // 3. Send to Gemini for Vision Classification
    let aiTags;
    try {
      console.log('Gemini API Key present:', !!process.env.GEMINI_API_KEY);
      const geminiAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
      const model = geminiAI.getGenerativeModel({ model: "gemini-3.5-flash" });
      
      const prompt = `You are an expert fashion stylist AI. Analyze the uploaded clothing item image very carefully.

IMPORTANT RULES:
- Look at the ENTIRE garment shape to determine category. A dress is "one_piece", not "top".
- Identify the EXACT colors you see. Be specific (e.g. "butter yellow", "navy blue", "olive green").
- Consider the garment's cut, fabric, and style for formality and subcategory.

Return ONLY a valid JSON object (no markdown, no code fences, no extra text) with this exact schema:
{
  "category": "top | bottom | footwear | outerwear | accessory | one_piece",
  "subcategory": "specific type like: t-shirt, hoodie, jeans, sneakers, midi dress, maxi skirt, bomber jacket",
  "colors": ["primary color", "secondary color if any"],
  "formality": "casual | smart_casual | business | formal | athletic",
  "confidenceScore": 0.95
}`;

      const imageParts = [
        {
          inlineData: {
            data: buffer.toString('base64'),
            mimeType: file.type
          }
        }
      ];

      const result = await model.generateContent([prompt, ...imageParts]);
      const responseText = result.response.text();
      console.log('Gemini raw response:', responseText);
      
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      aiTags = JSON.parse(cleanJson);
      console.log('Parsed AI tags:', aiTags);
    } catch (geminiErr) {
      console.error('Gemini classification error details:', JSON.stringify(geminiErr, Object.getOwnPropertyNames(geminiErr)));
      // Fallback tags if Gemini fails
      aiTags = {
        category: "top",
        subcategory: "unknown",
        colors: ["unknown"],
        formality: "casual",
        confidenceScore: 0.5
      };
    }

    return NextResponse.json({
      imageUrl,
      tags: aiTags
    });

  } catch (error) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: 'Failed to process image' }, { status: 500 });
  }
}
