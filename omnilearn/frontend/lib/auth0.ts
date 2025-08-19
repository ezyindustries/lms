import { initAuth0 } from '@auth0/nextjs-auth0';

const auth0Config = {
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001',
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL || `https://${process.env.AUTH0_DOMAIN}`,
  clientID: process.env.AUTH0_CLIENT_ID!,
  clientSecret: process.env.AUTH0_CLIENT_SECRET!,
  secret: process.env.AUTH0_SECRET || process.env.JWT_SECRET || 'LONG_RANDOM_VALUE',
  clockTolerance: 60,
  httpTimeout: 5000,
  enableTelemetry: false,
  routes: {
    callback: '/api/auth/callback',
    postLogoutRedirect: '/',
  },
  session: {
    rolling: true,
    rollingDuration: 60 * 60 * 24 * 7, // 7 days
    absoluteDuration: 60 * 60 * 24 * 30, // 30 days
  },
};

export default initAuth0(auth0Config);