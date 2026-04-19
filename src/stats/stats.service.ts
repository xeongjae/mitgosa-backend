import * as fs from 'fs';
import * as path from 'path';
import { Injectable } from '@nestjs/common';

export interface StatsShape {
  totalVisitors: number;
  totalAnalysis: number;
  dailyStats: Record<
    string,
    {
      visitors: number;
      analysis: number;
    }
  >;
  visitedIPs: Record<string, string>;
}

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

@Injectable()
export class StatsService {
  private readonly statsFile = path.join(process.cwd(), 'stats.json');

  loadStats(): StatsShape {
    try {
      const raw = fs.readFileSync(this.statsFile, 'utf8');
      return JSON.parse(raw) as StatsShape;
    } catch {
      return {
        totalVisitors: 0,
        totalAnalysis: 0,
        dailyStats: {},
        visitedIPs: {},
      };
    }
  }

  saveStats(stats: StatsShape): void {
    fs.writeFileSync(this.statsFile, JSON.stringify(stats, null, 2));
  }

  /** 방문 세션 카운트 (Express 미들웨어와 동일 규칙·로그) */
  recordVisitor(clientIp: string): void {
    try {
      console.log(`클라이언트 IP: ${clientIp}`);

      const stats = this.loadStats();
      const now = new Date();
      const koreaTime = new Date(now.getTime() + 9 * 60 * 60 * 1000);
      const today = koreaTime.toISOString().split('T')[0];

      if (!stats.dailyStats[today]) {
        stats.dailyStats[today] = { visitors: 0, analysis: 0 };
      }

      if (!stats.visitedIPs || typeof stats.visitedIPs !== 'object') {
        stats.visitedIPs = {};
      }

      const lastVisit = stats.visitedIPs[clientIp];
      const isNewSession =
        !lastVisit ||
        now.getTime() - new Date(lastVisit).getTime() > SESSION_TIMEOUT_MS;

      if (isNewSession) {
        stats.totalVisitors++;
        stats.dailyStats[today].visitors++;
        stats.visitedIPs[clientIp] = now.toISOString();

        console.log(
          `새로운 방문자: ${clientIp} (총 ${stats.totalVisitors}명, 오늘 ${stats.dailyStats[today].visitors}명)`,
        );

        this.saveStats(stats);
      }
    } catch (err) {
      console.error('통계 처리 오류:', err);
    }
  }

  /** 성공한 분석 1건 반영 */
  recordAnalysis(): void {
    try {
      const stats = this.loadStats();
      const koreaTime = new Date(new Date().getTime() + 9 * 60 * 60 * 1000);
      const today = koreaTime.toISOString().split('T')[0];

      stats.totalAnalysis++;

      if (!stats.dailyStats[today]) {
        stats.dailyStats[today] = { visitors: 0, analysis: 0 };
      }
      stats.dailyStats[today].analysis++;

      console.log(
        `분석 완료! 총 ${stats.totalAnalysis}번째 분석, 오늘 ${stats.dailyStats[today].analysis}번째`,
      );

      this.saveStats(stats);
    } catch (err) {
      console.error('분석 통계 업데이트 오류:', err);
    }
  }

  getSummary(): {
    totalVisitors: number;
    totalAnalysis: number;
    todayVisitors: number;
    todayAnalysis: number;
  } {
    const stats = this.loadStats();
    const koreaTime = new Date(new Date().getTime() + 9 * 60 * 60 * 1000);
    const today = koreaTime.toISOString().split('T')[0];

    return {
      totalVisitors: stats.totalVisitors,
      totalAnalysis: stats.totalAnalysis,
      todayVisitors: stats.dailyStats[today]?.visitors ?? 0,
      todayAnalysis: stats.dailyStats[today]?.analysis ?? 0,
    };
  }
}
