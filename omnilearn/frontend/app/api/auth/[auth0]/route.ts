import { handleAuth, handleCallback } from '@auth0/nextjs-auth0';
import { NextRequest } from 'next/server';
import { api } from '@/services/api';

const afterCallback = async (req: NextRequest, session: any, state: any) => {
  try {
    // Exchange Auth0 session for our backend JWT
    const response = await api.post('/auth/callback/auth0', {
      auth0Id: session.user.sub,
      email: session.user.email,
      name: session.user.name,
      picture: session.user.picture,
    });

    // Store our backend token
    if (response.data.accessToken) {
      session.accessToken = response.data.accessToken;
      session.refreshToken = response.data.refreshToken;
      session.backendUser = response.data.user;
    }
  } catch (error) {
    console.error('Failed to sync with backend:', error);
  }

  return session;
};

export const GET = handleAuth({
  callback: handleCallback({ afterCallback }),
});