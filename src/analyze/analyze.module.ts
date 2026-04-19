import { Module } from '@nestjs/common';
import { GeminiAnalyzerService } from '../analyzers/gemini-analyzer.service';
import { StatsModule } from '../stats/stats.module';
import { AnalyzeController } from './analyze.controller';
import { AnalyzeService } from './analyze.service';

@Module({
  imports: [StatsModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService, GeminiAnalyzerService],
})
export class AnalyzeModule {}
