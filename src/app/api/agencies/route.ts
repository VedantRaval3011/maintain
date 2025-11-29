import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Agency from '@/models/Agency';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  try {
    const agencies = await Agency.find({});
    return NextResponse.json(agencies);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch agencies' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const body = await req.json();
    const agency = await Agency.create(body);
    return NextResponse.json(agency, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create agency' }, { status: 500 });
  }
}
