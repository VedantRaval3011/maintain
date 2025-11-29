import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Ticket from '@/models/Ticket';
import Counter from '@/models/Counter';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  try {
    const tickets = await Ticket.find({})
      .populate('categoryId')
      .populate('subCategoryId')
      .populate('locationId')
      .populate('agencyId')
      .sort({ createdAt: -1 });
    return NextResponse.json(tickets);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const body = await req.json();
    
    // Auto-increment Ticket ID
    const counter = await Counter.findByIdAndUpdate(
      { _id: 'ticketId' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    
    const ticketId = `TCK-${counter.seq.toString().padStart(3, '0')}`;
    
    const ticket = await Ticket.create({ ...body, ticketId });
    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
