import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-auth0';
import { ConfigService } from '../../../config/config.service';
import { AuthService } from '../auth.service';

@Injectable()
export class Auth0Strategy extends PassportStrategy(Strategy, 'auth0') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      domain: configService.auth0Domain,
      clientID: configService.auth0ClientId,
      clientSecret: configService.auth0ClientSecret,
      callbackURL: configService.auth0CallbackUrl,
      scope: 'openid email profile',
      state: false,
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    extraParams: any,
    profile: any,
  ): Promise<any> {
    // Extract user info from Auth0 profile
    const { emails, displayName, id: auth0Id, picture } = profile;
    const email = emails?.[0]?.value;

    if (!email) {
      throw new Error('No email found in Auth0 profile');
    }

    // Find or create user in our database
    const user = await this.authService.findOrCreateAuth0User({
      auth0Id,
      email,
      name: displayName || email.split('@')[0],
      picture,
    });

    return user;
  }
}