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

    const outfit = await prisma.outfit.create({
      data: {
        userId: payload.userId,
        occasion: data.occasion || null,
        stylistNotes: data.stylistNotes || null,
        items: {
          connect: (data.itemIds || []).filter(Boolean).map((id: string) => ({ id })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(outfit);
  } catch (error) {
    console.error('Save Outfit Error:', error);
    return NextResponse.json({ error: 'Failed to save outfit' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const outfits = await prisma.outfit.findMany({
      where: { userId: payload.userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(outfits);
  } catch (error) {
    console.error('Fetch Outfits Error:', error);
    return NextResponse.json({ error: 'Failed to fetch outfits' }, { status: 500 });
  }
}
