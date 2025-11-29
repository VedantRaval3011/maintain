import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Location from '@/models/Location';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  try {
    const locations = await Location.find({}).populate('parentLocationId');
    return NextResponse.json(locations);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const body = await req.json();
    const location = await Location.create(body);
    return NextResponse.json(location, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create location' }, { status: 500 });
  }
}
