import axios from 'axios';

interface MusinsaReviewApiBody {
  data?: {
    list?: Array<{
      content?: string;
      goods?: {
        goodsName?: string;
        brandName?: string;
        goodsImageFile?: string;
      };
    }>;
    page?: {
      totalPages?: number;
    };
  };
}

export interface CrawlProduct {
  name?: string;
  brand?: string;
  image?: string;
  url?: string;
}

function getGoodsNo(url: string): string | null {
  try {
    const match = url.match(/\/products\/(\d+)/);
    return match ? match[1] : null;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('goodsNo extraction error:', msg);
    return null;
  }
}

async function fetchReviews(
  goodsNo: string | null,
  url: string,
): Promise<{ reviews: string[]; productInfo: CrawlProduct | null }> {
  const allReviews: string[] = [];
  let page = 0;
  let hasMoreReviews = true;
  let productInfo: CrawlProduct | null = null;

  if (!goodsNo) {
    return { reviews: [], productInfo: null };
  }

  try {
    while (hasMoreReviews) {
      const response = await axios.get(
        `https://goods.musinsa.com/api2/review/v1/view/list`,
        {
          params: {
            page,
            pageSize: 10,
            goodsNo,
            sort: 'up_cnt_desc',
            selectedSimilarNo: goodsNo,
            myFilter: false,
            hasPhoto: false,
            isExperience: false,
          },
          headers: {
            accept: 'application/json, text/plain, */*',
            'accept-language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          },
          timeout: 10000,
          withCredentials: true,
        },
      );

      const payload = response.data as MusinsaReviewApiBody;
      const list = payload.data?.list;
      if (Array.isArray(list) && list.length > 0) {
        const first = list[0];
        if (productInfo === null && first?.goods) {
          const goods = first.goods;
          productInfo = {
            name: goods.goodsName || '',
            brand: goods.brandName || '',
            image: goods.goodsImageFile
              ? `https://image.msscdn.net${String(goods.goodsImageFile).replace(
                  '_100.jpg',
                  '_500.jpg',
                )}`
              : '',
            url,
          };
        }

        const reviews = list
          .map((review) => review.content?.trim())
          .filter((c): c is string => !!c && c.length > 0);

        allReviews.push(...reviews);

        const totalPages = payload.data?.page?.totalPages ?? 0;
        if (page >= totalPages - 1) {
          hasMoreReviews = false;
        }
      } else {
        hasMoreReviews = false;
      }

      page++;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    return { reviews: allReviews, productInfo };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Review fetch failed:', msg);
    return { reviews: [], productInfo: null };
  }
}

export async function crawlMusinsa(url: string): Promise<{
  product: CrawlProduct;
  reviews: string[];
}> {
  try {
    const goodsNo = getGoodsNo(url);
    const { reviews, productInfo } = await fetchReviews(goodsNo, url);

    if (reviews.length > 0) {
      return { product: productInfo ?? {}, reviews };
    }
    return { product: productInfo ?? {}, reviews: [] };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Musinsa crawl error:', msg);
    return { product: {}, reviews: [] };
  }
}
