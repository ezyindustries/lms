import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Get config service
  const configService = app.get(ConfigService);
  
  // Global prefix
  app.setGlobalPrefix('api/v1');
  
  // Enable CORS
  app.enableCors({
    origin: configService.corsOrigin,
    credentials: true,
  });
  
  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  
  // Global serializer interceptor
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));
  
  // Swagger setup
  if (configService.swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('OmniLearn API')
      .setDescription('The OmniLearn Learning Management System API')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management endpoints')
      .addTag('courses', 'Course management endpoints')
      .addTag('enrollments', 'Enrollment management endpoints')
      .addTag('payments', 'Payment processing endpoints')
      .build();
      
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(configService.swaggerPath, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }
  
  const port = configService.port;
  await app.listen(port);
  
  console.log(`Application is running on: http://localhost:${port}`);
  if (configService.swaggerEnabled) {
    console.log(`Swagger documentation: http://localhost:${port}/${configService.swaggerPath}`);
  }
}
bootstrap();
