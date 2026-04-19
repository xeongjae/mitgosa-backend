import { Controller, Get, InternalServerErrorException } from '@nestjs/common';
import { StatsService } from './stats.service';

@Controller('api')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('stats')
  getStats() {
    try {
      return this.statsService.getSummary();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('통계 조회 오류:', error);
      throw new InternalServerErrorException({
        error: '통계를 불러올 수 없습니다.',
        details: message,
      });
    }
  }
}
