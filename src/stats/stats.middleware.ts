import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { StatsService } from './stats.service';

@Injectable()
export class StatsMiddleware implements NestMiddleware {
  constructor(private readonly statsService: StatsService) {}

  use(req: Request, _res: Response, next: NextFunction): void {
    try {
      let clientIp = req.ip || req.socket.remoteAddress || 'unknown';

      const forwarded = req.headers['x-forwarded-for'];
      if (typeof forwarded === 'string' && forwarded.length > 0) {
        clientIp = forwarded.split(',')[0].trim();
      }

      this.statsService.recordVisitor(clientIp);
      next();
    } catch (error) {
      console.error('통계 처리 오류:', error);
      next();
    }
  }
}
