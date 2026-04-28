import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

/** DB에 유지하는 전역 최근 분석 건수 */
const MAX_STORED_GLOBAL = 20;

/** 이 서비스가 쓰는 `prisma.recentAnalysis` 호출만 묘사 (IDE가 생성 클라이언트를 못 잡을 때 대비) */
interface RecentAnalysisDelegate {
  create(args: {
    data: { sourceUrl: string; payload: Prisma.InputJsonValue };
  }): Promise<{ id: string }>;
  findMany(args: {
    orderBy: { createdAt: 'asc' };
    skip: number;
    select: { id: true };
  }): Promise<{ id: string }[]>;
  findMany(args: {
    orderBy: { createdAt: 'desc' };
    take: number;
    select: {
      id: true;
      sourceUrl: true;
      createdAt: true;
      payload: true;
    };
  }): Promise<
    Array<{
      id: string;
      sourceUrl: string;
      createdAt: Date;
      payload: Prisma.JsonValue;
    }>
  >;
  deleteMany(args: {
    where: { id: { in: string[] } };
  }): Promise<{ count: number }>;
}

@Injectable()
export class RecentAnalysisService {
  constructor(private readonly prisma: PrismaService) {}

  private get recentAnalysis(): RecentAnalysisDelegate {
    return (
      this.prisma as unknown as { recentAnalysis: RecentAnalysisDelegate }
    ).recentAnalysis;
  }

  /**
   * 분석 성공 시 저장. 전역 기준 최신 MAX_STORED_GLOBAL 건만 유지한다.
   */
  async saveAfterSuccess(
    sourceUrl: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.recentAnalysis.create({
        data: {
          sourceUrl,
          payload: payload as Prisma.InputJsonValue,
        },
      });

      const excess = await this.recentAnalysis.findMany({
        orderBy: { createdAt: 'asc' },
        skip: MAX_STORED_GLOBAL,
        select: { id: true },
      });

      if (excess.length === 0) {
        return;
      }

      await this.recentAnalysis.deleteMany({
        where: { id: { in: excess.map((r) => r.id) } },
      });
    } catch (err) {
      console.error('[RecentAnalysis] 저장 실패:', err);
    }
  }

  /**
   * 메인 등에서 쓸 최근 분석 목록 (최신순). limit 기본 10, 상한 20.
   */
  async listRecent(limit: number): Promise<
    Array<{
      id: string;
      sourceUrl: string;
      createdAt: Date;
      payload: Prisma.JsonValue;
    }>
  > {
    const safe = Math.min(Math.max(limit, 1), 20);
    return await this.recentAnalysis.findMany({
      orderBy: { createdAt: 'desc' },
      take: safe,
      select: {
        id: true,
        sourceUrl: true,
        createdAt: true,
        payload: true,
      },
    });
  }
}
