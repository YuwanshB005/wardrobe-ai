import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const token = cookies().get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Outfit ID is required' }, { status: 400 });
    }

    // Verify the outfit belongs to the authenticated user
    const outfit = await prisma.outfit.findUnique({ where: { id } });
    if (!outfit || outfit.userId !== payload.userId) {
      return NextResponse.json({ error: 'Outfit not found' }, { status: 404 });
    }

    await prisma.outfit.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Outfit Error:', error);
    return NextResponse.json({ error: 'Failed to delete outfit' }, { status: 500 });
  }
}
