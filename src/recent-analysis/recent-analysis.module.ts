import { Module } from '@nestjs/common';
import { RecentAnalysisController } from './recent-analysis.controller';
import { RecentAnalysisService } from './recent-analysis.service';

@Module({
  controllers: [RecentAnalysisController],
  providers: [RecentAnalysisService],
  exports: [RecentAnalysisService],
})
export class RecentAnalysisModule {}
