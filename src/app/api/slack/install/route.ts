import { NextRequest, NextResponse } from 'next/server';
import installProvider from '@/lib/slack/installer';

export async function GET(req: NextRequest) {
  try {
    const url = await installProvider.generateInstallUrl({
      scopes: [
        'channels:history',
        'chat:write',
        'commands',
        'im:history',
        'im:write',
        'users:read',
        'users:read.email',
      ],
      redirectUri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/slack/oauth_redirect`,
    });

    return NextResponse.redirect(url);
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
