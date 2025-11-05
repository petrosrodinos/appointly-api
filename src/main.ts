import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Appointly API')
    .setDescription('The Appointly API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // 'http://localhost:5173', 'http://localhost:3000'
  // const enabledCors = process.env.NODE_ENV !== 'local' && process.env.NODE_ENV !== 'development' ? [process.env.APP_URL, process.env.LANDING_URL] : ['*'];


  const isLocal = process.env.NODE_ENV === 'local' || process.env.NODE_ENV === 'development';

  const enabledCors = isLocal
    ? ['*']
    : [process.env.APP_URL, process.env.LANDING_URL];


  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || enabledCors.includes('*') || enabledCors.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`CORS blocked for origin: ${origin}`);
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Access-Control-Allow-Origin'],
  });

  app.use(
    '/stripe/webhooks',
    express.raw({ type: 'application/json' }),
  );


  await app.listen(3001, '0.0.0.0');
}
bootstrap();
