import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', true);

  app.enableCors({
    origin: ['http://localhost:3000', 'https://mitgosa.vercel.app'],
    credentials: true,
  });

  const port = Number(process.env.PORT) || 8000;
  await app.listen(port);
  console.log(`서버가 포트 ${port}에서 실행 중입니다.`);
}

void bootstrap();
