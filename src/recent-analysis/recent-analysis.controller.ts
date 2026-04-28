import { Controller, Get, Query } from '@nestjs/common';
import { RecentAnalysisService } from './recent-analysis.service';

@Controller('api')
export class RecentAnalysisController {
  constructor(private readonly recentAnalysisService: RecentAnalysisService) {}

  /**
   * 전역 최근 분석 목록 (최신순).
   * @param limit 기본 10, 최대 20
   */
  @Get('recent-analyses')
  async list(@Query('limit') limitStr?: string) {
    const parsed = parseInt(limitStr ?? '10', 10);
    const limit = Number.isFinite(parsed) ? parsed : 10;
    const items = await this.recentAnalysisService.listRecent(limit);
    return { items };
  }
}
