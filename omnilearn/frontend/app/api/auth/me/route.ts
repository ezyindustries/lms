import { getSession } from '@auth0/nextjs-auth0'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Return session data including our backend token if available
    return NextResponse.json({
      user: session.user,
      accessToken: session.accessToken,
      backendUser: session.backendUser,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get session' }, { status: 500 })
  }
}