import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

const DEFAULT_CORS_ORIGINS = ['http://localhost:3000'];

function getCorsOrigins(): string[] {
  const extra = process.env.CORS_ORIGINS?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set([...(extra ?? []), ...DEFAULT_CORS_ORIGINS])];
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', true);
  app.use(cookieParser());

  app.enableCors({
    origin: getCorsOrigins(),
    credentials: true,
  });

  const port = Number(process.env.PORT) || 8000;
  await app.listen(port);
  console.log(`서버가 포트 ${port}에서 실행 중입니다.`);
}

void bootstrap();
