import { Module } from '@nestjs/common';
import { GeminiAnalyzerService } from '../analyzers/gemini-analyzer.service';
import { RecentAnalysisModule } from '../recent-analysis/recent-analysis.module';
import { AnalyzeController } from './analyze.controller';
import { AnalyzeService } from './analyze.service';

@Module({
  imports: [RecentAnalysisModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService, GeminiAnalyzerService],
})
export class AnalyzeModule {}
