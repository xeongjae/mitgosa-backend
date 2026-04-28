import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private skipConnection(): boolean {
    return process.env.SKIP_DB === '1' || process.env.SKIP_DB === 'true';
  }

  async onModuleInit() {
    if (this.skipConnection()) {
      console.warn(
        '[Prisma] SKIP_DB 설정됨 — DB 연결 생략 (User 등 DB 사용 코드는 동작하지 않음)',
      );
      return;
    }
    await this.$connect();
  }

  async onModuleDestroy() {
    if (this.skipConnection()) {
      return;
    }
    await this.$disconnect();
  }
}
