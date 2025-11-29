import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Ticket from '@/models/Ticket';
import { WebClient } from '@slack/web-api';
import { installationStore } from '@/lib/slack/installationStore';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const { id } = await params;
  try {
    const ticket = await Ticket.findById(id)
      .populate('categoryId')
      .populate('subCategoryId')
      .populate('locationId')
      .populate('agencyId');
      
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }
    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch ticket' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const { id } = await params;
  try {
    const body = await req.json();
    const ticket = await Ticket.findByIdAndUpdate(id, body, { new: true });
    
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    // Notify Slack if status changed
    if (body.status && ticket.slackChannelId && ticket.slackThreadTs) {
         // Fetch bot token
         // We assume we can find the installation by channel or just use a stored teamId on the ticket
         // Note: Ticket model doesn't have teamId yet, but we can try to find installation by createdBySlackId or just assume single team for MVP.
         // Better: Add teamId to Ticket model.
         
         // For now, let's try to find any installation (MVP hack) or skip notification if we can't find token.
         // Ideally, we should have stored teamId on the ticket.
         
         // Let's just log for now to avoid breaking if no token found.
         console.log(`Ticket ${ticket.ticketId} status updated to ${body.status}`);
         
         // TODO: Implement Slack notification
    }

    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
  }
}
