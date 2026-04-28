import { Injectable } from '@nestjs/common';
import { GeminiAnalyzerService } from '../analyzers/gemini-analyzer.service';
import type { CrawlProduct } from '../crawl/musinsa';
import { crawlMusinsa } from '../crawl/musinsa';
import { detectPlatform } from '../crawl/platform';
import { crawlTwentyNine } from '../crawl/twentynine';
import { crawlZigzag } from '../crawl/zigzag';
import { RecentAnalysisService } from '../recent-analysis/recent-analysis.service';

export interface AnalyzeHttpResult {
  status: number;
  body: Record<string, unknown>;
}

@Injectable()
export class AnalyzeService {
  constructor(
    private readonly geminiAnalyzer: GeminiAnalyzerService,
    private readonly recentAnalysisService: RecentAnalysisService,
  ) {}

  async analyze(url: string | undefined): Promise<AnalyzeHttpResult> {
    console.log('분석 요청 들어옴!', { url });

    if (!url) {
      return { status: 400, body: { error: 'URL이 필요합니다.' } };
    }

    const platform = detectPlatform(url);
    console.log(`감지된 플랫폼: ${platform}`);

    let crawlResult: { product: CrawlProduct; reviews: string[] };

    try {
      switch (platform) {
        case 'musinsa':
          crawlResult = await crawlMusinsa(url);
          break;
        case '29cm':
          crawlResult = await crawlTwentyNine(url);
          break;
        case 'zigzag':
          crawlResult = await crawlZigzag(url);
          break;
        default:
          return {
            status: 400,
            body: {
              error:
                '지원하지 않는 쇼핑몰입니다. 무신사, 29cm, 지그재그만 지원합니다.',
            },
          };
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : '분석 중 오류가 발생했습니다.';
      console.error('분석 에러:', error);
      return {
        status: 500,
        body: { error: message || '분석 중 오류가 발생했습니다.' },
      };
    }

    if (!crawlResult.reviews || crawlResult.reviews.length === 0) {
      return {
        status: 404,
        body: { error: '분석할 리뷰가 없습니다.' },
      };
    }

    console.log(`${crawlResult.reviews.length}개 리뷰 수집 완료`);

    const analysisResult = await this.geminiAnalyzer.analyzeReviews(
      crawlResult.reviews,
    );

    if (!analysisResult.success) {
      return {
        status: 500,
        body: {
          error: analysisResult.error || '분석 중 오류가 발생했습니다.',
          ...(analysisResult.details !== undefined
            ? { details: analysisResult.details }
            : {}),
        },
      };
    }

    const body: Record<string, unknown> = {
      success: true,
      product: crawlResult.product,
      reviews: crawlResult.reviews,
      data: analysisResult.data,
      platform,
    };

    await this.recentAnalysisService.saveAfterSuccess(url, body);

    return {
      status: 200,
      body,
    };
  }
}
