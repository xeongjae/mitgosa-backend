import axios from 'axios';
import * as cheerio from 'cheerio';
import type { CrawlProduct } from './musinsa';

function getProductId(url: string): string | null {
  try {
    const match = url.match(/\/products\/(\d+)/);
    return match ? match[1] : null;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Product ID extraction error:', msg);
    return null;
  }
}

async function fetchProductInfo(url: string): Promise<CrawlProduct | null> {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'accept-language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data as string);

    const fullTitle = $('title').text().trim();
    const productName = fullTitle
      .replace(' - 감도 깊은 취향 셀렉트샵 29CM', '')
      .trim();

    const productNameFromId = $('#pdp_product_name').text().trim();
    const brandName = $('h3.flex.items-center span').text().trim();
    const productImage =
      $('img.h-full.w-full.object-cover').first().attr('src') ||
      $('img').first().attr('src') ||
      '';

    const finalProductName = productNameFromId || productName || '';

    return {
      name: finalProductName,
      brand: brandName || '',
      image: productImage,
      url,
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Product info fetch failed:', msg);
    return null;
  }
}

async function fetchReviews(itemId: string): Promise<string[]> {
  const allReviews: string[] = [];
  let page = 0;
  let hasMoreReviews = true;

  try {
    while (hasMoreReviews) {
      const response = await axios.get(
        `https://review-api.29cm.co.kr/api/v4/reviews`,
        {
          params: {
            itemId,
            page,
            size: 20,
            sort: 'best',
          },
          headers: {
            accept: '*/*',
            'accept-language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
            'sec-ch-ua':
              '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"macOS"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-site',
          },
          timeout: 10000,
        },
      );

      const reviewBody = response.data as {
        data?: {
          results?: Array<{ contents?: string }>;
          next?: unknown;
        };
      };
      const results = reviewBody.data?.results;

      if (results && results.length > 0) {
        const reviews = results
          .map((review) => review.contents?.trim())
          .filter(
            (content): content is string => !!content && content.length > 0,
          );

        allReviews.push(...reviews);
        hasMoreReviews = reviewBody.data?.next !== null;
      } else {
        hasMoreReviews = false;
      }

      page++;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    return allReviews;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Review fetch failed:', msg);
    return [];
  }
}

export async function crawlTwentyNine(url: string): Promise<{
  product: CrawlProduct;
  reviews: string[];
}> {
  try {
    const itemId = getProductId(url);
    if (!itemId) {
      return { product: {}, reviews: [] };
    }

    const [productInfo, reviews] = await Promise.all([
      fetchProductInfo(url),
      fetchReviews(itemId),
    ]);

    return {
      product: productInfo ?? { url },
      reviews,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('29cm crawl error:', msg);
    return { product: {}, reviews: [] };
  }
}
