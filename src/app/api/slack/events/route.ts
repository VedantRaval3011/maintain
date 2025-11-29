import { NextRequest, NextResponse } from 'next/server';
import app from '@/lib/slack/app';
import { installationStore } from '@/lib/slack/installationStore';
import { WebClient } from '@slack/web-api';
import { detectCategory, detectPriority } from '@/lib/slack/nlp';
import { getWizardBlocks } from '@/lib/slack/blocks';
import Category from '@/models/Category';
import Location from '@/models/Location';
import Agency from '@/models/Agency';
import TicketSession from '@/models/TicketSession';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. URL Verification (Required by Slack)
    if (body.type === 'url_verification') {
      return NextResponse.json({ challenge: body.challenge });
    }

    console.log('🔹 Slack Event Received:', JSON.stringify(body, null, 2));

    // 2. Verify Request Signature (Skipped for now, but important for prod)

    // Handle 'message' and 'app_mention'
    if (body.event && (body.event.type === 'message' || body.event.type === 'app_mention') && !body.event.bot_id) {
        const event = body.event;
        const text = event.text;
        const channelId = event.channel;
        const userId = event.user;
        const teamId = body.team_id;

        console.log(`Processing event: ${event.type}, Text: ${text}, Team: ${teamId}`);

        // 1. Detect Keywords
        // We need to fetch the installation to get the bot token
        const installation = await installationStore.fetchInstallation({
            teamId: teamId,
            isEnterpriseInstall: false,
            enterpriseId: undefined,
        });

        if (!installation) {
            console.error('❌ No installation found for team:', teamId);
            return NextResponse.json({ ok: true });
        }
        
        if (!installation.bot?.token) {
             console.error('❌ No bot token found in installation');
             return NextResponse.json({ ok: true });
        }

        console.log('✅ Installation found, creating client...');
        const client = new WebClient(installation.bot.token);
             
        // Check if it's a "Done" message in a thread
        if (event.thread_ts) {
             // Handle ticket completion logic here (TODO)
             console.log('Message in thread, ignoring for wizard start.');
        } else {
             // New Ticket Wizard
             console.log('🚀 Starting Ticket Wizard...');
             const categoryId = await detectCategory(text);
             const priority = detectPriority(text);
             
             // Fetch Masters
             const categories = await Category.find({ active: true });
             const locations = await Location.find({ active: true });
             const agencies = await Agency.find({ active: true });

             // Create Initial Session State
             const initialState = {
                 categoryId: categoryId || undefined,
                 priority: priority,
             };
             
             const blocks = getWizardBlocks(initialState, categories, locations, agencies);
             
             // Post Wizard Message
             console.log('Sending blocks to Slack...');
             const response = await client.chat.postMessage({
                 channel: channelId,
                 text: 'Ticket Wizard', // Fallback text
                 blocks: blocks,
             });
             console.log('Message sent:', response.ok);
             
             // Save Session
             await TicketSession.create({
                 userId,
                 channelId,
                 messageTs: response.ts,
                 description: text,
                 categoryId: categoryId || undefined,
                 priority: priority,
             });
        }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
