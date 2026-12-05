import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();

    const newItem = await prisma.clothingItem.create({
      data: {
        userId: payload.userId,
        imageUrl: data.imageUrl,
        category: data.category,
        subcategory: data.subcategory || '',
        colors: JSON.stringify(data.colors || []),
        formality: data.formality || '',
        confidenceScore: data.confidenceScore || 1.0,
      }
    });

    return NextResponse.json(newItem);
  } catch (error) {
    console.error('Save Item Error:', error);
    return NextResponse.json({ error: 'Failed to save item to database' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const items = await prisma.clothingItem.findMany({
      where: { userId: payload.userId },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error('Fetch Items Error:', error);
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 });
  }
}
