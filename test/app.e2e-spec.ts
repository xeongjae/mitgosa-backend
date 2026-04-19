import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn().mockResolvedValue(undefined),
        $disconnect: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /api/stats — 200 & 집계 필드', () => {
    return request(app.getHttpServer())
      .get('/api/stats')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('totalVisitors');
        expect(res.body).toHaveProperty('totalAnalysis');
        expect(res.body).toHaveProperty('todayVisitors');
        expect(res.body).toHaveProperty('todayAnalysis');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
