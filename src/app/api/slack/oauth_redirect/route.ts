import { NextRequest, NextResponse } from 'next/server';
import installProvider from '@/lib/slack/installer';

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  if (!code || !state) {
    return new NextResponse('Missing code or state', { status: 400 });
  }

  try {
    // Manually handle the callback to avoid Node.js stream issues in App Router
    // Verify state (InstallProvider does this internally, but we might need to expose it or trust the flow)
    // Actually, installProvider.handleCallback is the standard way. 
    // If we want to avoid the req/res mocking, we can use the low-level client.
    
    // However, installProvider handles state verification which is crucial for security.
    // Let's try to use a mock request/response object that satisfies the type signature.
    
    const reqMock: any = {
        headers: Object.fromEntries(req.headers),
        url: req.url,
        method: req.method,
    };
    
    const resMock: any = {
        setHeader: () => {},
        writeHead: () => {},
        end: () => {},
    };

    await installProvider.handleCallback(reqMock, resMock);

    return new NextResponse('Installation successful! You can close this tab.', { status: 200 });
  } catch (error) {
    console.error('OAuth Error:', error);
    return new NextResponse('Installation failed', { status: 500 });
  }
}
