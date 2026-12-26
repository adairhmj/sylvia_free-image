export const runtime = 'edge';

import { getRequestContext } from '@cloudflare/next-on-pages';
import { auth } from '@/auth';

export async function GET() {
  const { env } = getRequestContext();
  const authenticationRequired = env.ENABLE_AUTH_API === 'true';
  const isAuthenticated = authenticationRequired
    ? Boolean((await auth())?.user)
    : true;

  const providers = ['tg'];

  if (env.TG_BOT_TOKEN && env.TG_CHAT_ID && isAuthenticated) {
    providers.unshift('tgchannel');
  }

  if (env.IMGRS && isAuthenticated) {
    providers.unshift('r2');
  }

  return Response.json({ providers });
}
