import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  constructor(private configService: NestConfigService) {}

  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development');
  }

  get port(): number {
    return this.configService.get<number>('PORT', 3000);
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  // Database config
  get dbHost(): string {
    return this.configService.get<string>('DB_HOST', 'localhost');
  }

  get dbPort(): number {
    return this.configService.get<number>('DB_PORT', 5432);
  }

  get dbUsername(): string {
    return this.configService.get<string>('DB_USERNAME', 'omnilearn');
  }

  get dbPassword(): string {
    return this.configService.get<string>('DB_PASSWORD', 'omnilearn_password');
  }

  get dbDatabase(): string {
    return this.configService.get<string>('DB_DATABASE', 'omnilearn_db');
  }

  // Redis config
  get redisHost(): string {
    return this.configService.get<string>('REDIS_HOST', 'localhost');
  }

  get redisPort(): number {
    return this.configService.get<number>('REDIS_PORT', 6379);
  }

  get redisPassword(): string | undefined {
    return this.configService.get<string>('REDIS_PASSWORD');
  }

  // JWT config
  get jwtSecret(): string {
    return this.configService.get<string>('JWT_SECRET', 'default-secret');
  }

  get jwtExpiration(): string {
    return this.configService.get<string>('JWT_EXPIRATION', '7d');
  }

  // Swagger config
  get swaggerEnabled(): boolean {
    return this.configService.get<boolean>('SWAGGER_ENABLED', true);
  }

  get swaggerPath(): string {
    return this.configService.get<string>('SWAGGER_PATH', 'api-docs');
  }

  // CORS config
  get corsOrigin(): string {
    return this.configService.get<string>('CORS_ORIGIN', 'http://localhost:3001');
  }

  // File upload config
  get maxFileSize(): number {
    return this.configService.get<number>('MAX_FILE_SIZE', 10485760);
  }

  get uploadPath(): string {
    return this.configService.get<string>('UPLOAD_PATH', './uploads');
  }

  // Auth0 config
  get auth0Domain(): string {
    return this.configService.get<string>('AUTH0_DOMAIN', '');
  }

  get auth0ClientId(): string {
    return this.configService.get<string>('AUTH0_CLIENT_ID', '');
  }

  get auth0ClientSecret(): string {
    return this.configService.get<string>('AUTH0_CLIENT_SECRET', '');
  }

  get auth0CallbackUrl(): string {
    return this.configService.get<string>('AUTH0_CALLBACK_URL', 'http://localhost:3001/api/auth/callback');
  }

  get auth0Audience(): string {
    return this.configService.get<string>('AUTH0_AUDIENCE', '');
  }
}