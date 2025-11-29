import { App, ExpressReceiver } from '@slack/bolt';
import { installationStore } from './installationStore';

// We need a receiver to handle requests in Next.js
// However, Bolt's ExpressReceiver is designed for Express.
// For Next.js App Router, we typically use the HTTP receiver or just the App with a custom receiver.
// But since we are handling the routes manually in Next.js, we might just need the App instance 
// to process the events.

// Actually, for Next.js App Router, we can't easily use the standard Receiver because it expects to listen on a port.
// We will use the App to process events, but we need to pass the request/response manually.

const app = new App({
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  clientId: process.env.SLACK_CLIENT_ID,
  clientSecret: process.env.SLACK_CLIENT_SECRET,
  stateSecret: process.env.SLACK_STATE_SECRET,
  scopes: [
    'channels:history',
    'chat:write',
    'commands',
    'im:history',
    'im:write',
    'users:read',
    'users:read.email',
  ],
  installationStore: installationStore,
  // We don't start the app internally, we just use it to process logic
  processBeforeResponse: true, 
});

export default app;
