import { NextRequest, NextResponse } from 'next/server';
import { userQueries } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const users = userQueries.getAllUsers();
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}