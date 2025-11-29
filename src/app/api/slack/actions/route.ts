import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Category from '@/models/Category';
import Location from '@/models/Location';
import Agency from '@/models/Agency';
import Ticket from '@/models/Ticket';
import TicketSession from '@/models/TicketSession';
import Counter from '@/models/Counter';
import { getWizardBlocks } from '@/lib/slack/blocks';
import { WebClient } from '@slack/web-api';
import { installationStore } from '@/lib/slack/installationStore';

export async function POST(req: NextRequest) {
  try {
    // Slack sends payload as form-data 'payload' field
    const formData = await req.formData();
    const payloadStr = formData.get('payload') as string;
    
    if (!payloadStr) {
        return new NextResponse('Bad Request', { status: 400 });
    }

    const payload = JSON.parse(payloadStr);
    await connectToDatabase();

    // Verify request (TODO: Add signature verification middleware)

    // Get Bot Token
    const installation = await installationStore.fetchInstallation({
        teamId: payload.team.id,
        isEnterpriseInstall: false,
        enterpriseId: undefined,
    });
    
    if (!installation || !installation.bot?.token) {
        return new NextResponse('Installation not found', { status: 401 });
    }

    const client = new WebClient(installation.bot.token);

    // Handle Actions
    if (payload.type === 'block_actions') {
        const action = payload.actions[0];
        const actionId = action.action_id;
        const userId = payload.user.id;
        const channelId = payload.channel.id;
        const messageTs = payload.message.ts;

        // Find Session
        let session = await TicketSession.findOne({ userId, channelId, messageTs });
        
        if (!session && actionId !== 'cancel_ticket') {
             // If no session found (expired?), maybe create one or error.
             // For now, ignore or create new if possible (but we need description).
             return NextResponse.json({ ok: true });
        }

        if (actionId === 'select_category') {
            session.categoryId = action.selected_option.value;
            await session.save();
        } else if (actionId === 'priority_low' || actionId === 'priority_medium' || actionId === 'priority_high') {
            session.priority = action.value;
            await session.save();
        } else if (actionId === 'select_location') {
            session.locationId = action.selected_option.value;
            await session.save();
        } else if (actionId === 'select_agency') {
            session.agencyId = action.selected_option.value;
            await session.save();
        } else if (actionId === 'cancel_ticket') {
            await TicketSession.deleteOne({ _id: session._id });
            await client.chat.delete({
                channel: channelId,
                ts: messageTs,
            });
            return NextResponse.json({ ok: true });
        } else if (actionId === 'submit_ticket') {
             // Create Ticket
             const counter = await Counter.findByIdAndUpdate(
                { _id: 'ticketId' },
                { $inc: { seq: 1 } },
                { new: true, upsert: true }
              );
              const ticketId = `TCK-${counter.seq.toString().padStart(3, '0')}`;

             await Ticket.create({
                 ticketId,
                 description: session.description,
                 categoryId: session.categoryId,
                 priority: session.priority,
                 locationId: session.locationId,
                 agencyId: session.agencyId,
                 status: 'OPEN',
                 createdBySlackId: userId,
                 slackChannelId: channelId,
                 slackThreadTs: messageTs, // Or start a new thread?
             });
             
             // Delete Session
             await TicketSession.deleteOne({ _id: session._id });
             
             // Update Message to Success
             await client.chat.update({
                 channel: channelId,
                 ts: messageTs,
                 blocks: [
                     {
                         type: 'section',
                         text: {
                             type: 'mrkdwn',
                             text: `✅ *Ticket Created!* \nID: *${ticketId}*\nWe will notify you when it's resolved.`,
                         },
                     }
                 ]
             });
             
             return NextResponse.json({ ok: true });
        }

        // Re-render Wizard with updated state
        const categories = await Category.find({ active: true });
        const locations = await Location.find({ active: true });
        const agencies = await Agency.find({ active: true });
        
        const blocks = getWizardBlocks(session, categories, locations, agencies);
        
        await client.chat.update({
            channel: channelId,
            ts: messageTs,
            blocks: blocks,
            text: 'Ticket Wizard Updated',
        });

        return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
