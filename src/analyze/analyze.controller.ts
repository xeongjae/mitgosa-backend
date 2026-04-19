import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AnalyzeService } from './analyze.service';

@Controller('api')
export class AnalyzeController {
  constructor(private readonly analyzeService: AnalyzeService) {}

  @Post('analyze')
  async analyze(
    @Body() body: { url?: string },
    @Res({ passthrough: false }) res: Response,
  ) {
    const result = await this.analyzeService.analyze(body?.url);
    return res.status(result.status).json(result.body);
  }
}
