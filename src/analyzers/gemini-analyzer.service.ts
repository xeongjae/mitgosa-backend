import axios, { isAxiosError } from 'axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type GeminiAnalysisResult =
  | {
      success: true;
      data: Record<string, unknown>;
    }
  | {
      success: false;
      error: string;
      details?: unknown;
      raw_response?: string;
      statusCode?: number;
    };

@Injectable()
export class GeminiAnalyzerService {
  private readonly modelId = 'gemini-2.5-flash';

  constructor(private readonly config: ConfigService) {}

  async analyzeReviews(reviews: string[]): Promise<GeminiAnalysisResult> {
    const apiKey = this.config.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      return {
        success: false,
        error: 'GEMINI_API_KEY가 환경변수에 설정되지 않았습니다.',
      };
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1/models/${this.modelId}:generateContent`;

    try {
      if (!reviews || reviews.length === 0) {
        return {
          success: false,
          error: '분석할 리뷰가 없습니다.',
        };
      }

      const combinedReviews = reviews.join('\n\n');
      const truncatedReviews =
        combinedReviews.length > 5000
          ? `${combinedReviews.slice(0, 5000)}...`
          : combinedReviews;

      console.log(
        `[요청] 모델: ${this.modelId}, 리뷰: ${reviews.length}개, 텍스트 길이: ${truncatedReviews.length}자`,
      );

      const prompt = `다음은 패션 제품에 대한 여러 리뷰입니다. 이 리뷰들을 분석하여 아래 JSON 형식으로 요약해주세요. 말투는 친근한 느낌을 주는 말투를 사용해주세요:

${truncatedReviews}

다음 JSON 형식으로만 응답해주세요:
{
  "pros": ["장점1", "장점2", "장점3", "장점4", "장점5"],
  "cons": ["단점1", "단점2", "단점3", "단점4", "단점5"],
  "ratio": "긍정:중립:부정", // 전체 리뷰중 '긍적적인 내용의 리뷰', '긍정과 부정이 둘 다 있거나 중립적인 내용의 리뷰', '부정적인 내용 리뷰'의 비율을 추정해주세요.
  "summary": "전반적인 평가 요약 (100자 이내)",
  "size": "제품 사이즈에 관한 평가 (70자 이내)",
  "recommendation": "추천 대상 (70자 이내)"
}`;

      const response = await axios.post(
        `${apiUrl}?key=${apiKey}`,
        {
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      console.log('Gemini API 응답 받음');

      const geminiPayload = response.data as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText = geminiPayload.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof rawText !== 'string') {
        return {
          success: false,
          error: 'Gemini API 응답 형식이 올바르지 않습니다.',
        };
      }

      let responseText = rawText;

      responseText = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      console.log('파싱할 텍스트:', `${responseText.substring(0, 200)}...`);

      try {
        const jsonResult = JSON.parse(responseText) as Record<string, unknown>;
        jsonResult.total_reviews = reviews.length;

        console.log('JSON 파싱 성공');
        return {
          success: true,
          data: jsonResult,
        };
      } catch (parseError: unknown) {
        console.error('JSON 파싱 오류:', parseError);
        return {
          success: false,
          error: 'JSON 파싱 오류',
          raw_response: responseText,
        };
      }
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        if (error.response?.status === 429) {
          console.error('[429 Error] 할당량 초과.');
          console.error('상태 코드:', error.response.status);
          console.error(
            '에러 상세:',
            JSON.stringify(error.response.data, null, 2),
          );
        } else {
          console.error('Gemini API 요청 오류:', error.message);
          if (error.response) {
            console.error(
              'API 오류 응답:',
              JSON.stringify(error.response.data, null, 2),
            );
          }
        }

        const data = error.response?.data as
          | { error?: { message?: string } }
          | undefined;
        const apiMsg = data?.error?.message;

        return {
          success: false,
          error: apiMsg || error.message,
          details: error.response?.data,
          statusCode: error.response?.status,
        };
      }

      console.error('Gemini API 요청 오류:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}
