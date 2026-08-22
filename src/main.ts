import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { ExpressAdapter } from '@bull-board/express';
import { bullBoardAuthMiddleware } from './core/queues/bull-board.middleware';
import { BULL_BOARD_ADAPTER } from './core/queues/queues.constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Appointmy API')
    .setDescription('The Appointmy API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const isLocal = process.env.NODE_ENV === 'local' || process.env.NODE_ENV === 'development';

  const enabledCors = isLocal
    ? ['*']
    : [
      process.env.APP_URL,
      process.env.LANDING_URL,
      process.env.LANDING_URL.replace('://', '://www.'),
    ].filter(Boolean);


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

  const bullBoardAdapter = app.get<ExpressAdapter>(BULL_BOARD_ADAPTER);
  app.use('/admin/queues', bullBoardAuthMiddleware, bullBoardAdapter.getRouter());

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port, '0.0.0.0');
}
bootstrap();
