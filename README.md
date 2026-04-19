# mitgosa BE

Express 기반 `mitgosa-server`(리뷰 크롤링 + Gemini 분석) 로직을 **NestJS**로 옮긴 백엔드입니다. 프론트(`mitgosa-frontend`)의 `BASE_URL`(기본 `http://localhost:8000`)과 동일한 API 계약을 유지합니다.

## 스택

- NestJS 11 · TypeScript
- Prisma 5 · PostgreSQL (`User` MVP 스키마만 정의, 인증 모듈은 후속 작업)
- 크롤링: axios, cheerio (무신사 / 29CM / 지그재그)
- 분석: Google Gemini API (`GEMINI_API_KEY`)

## API

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/analyze` | `{ "url": "..." }` — 기존과 동일 JSON |
| GET | `/api/stats` | 방문·분석 집계 |

CORS: `http://localhost:3000`, `https://mitgosa.vercel.app`  
포트: `PORT` 또는 기본 **8000**

## 로컬 실행

1. `.env.example`을 복사해 `.env`로 두고 값을 채웁니다.
2. PostgreSQL 실행 예: `docker compose up -d`
3. 마이그레이션: `npx prisma migrate deploy` (또는 개발 시 `npm run prisma:migrate`)
4. Prisma 클라이언트: `npm run prisma:generate`
5. 서버: `npm run start:dev`

분석 기능을 쓰려면 `GEMINI_API_KEY`가 필요합니다.

## 개발 명령

```bash
npm run start:dev   # 개발 (watch)
npm run build
npm run lint
npm run test:e2e
```

## Git 원격

이 프로젝트는 [github.com/xeongjae/mitgosa-backend](https://github.com/xeongjae/mitgosa-backend)에 연결한다.

```bash
cd /path/to/mitgosa-backend
git init -b main   # 아직이면
git remote add origin https://github.com/xeongjae/mitgosa-backend.git
# GitHub에 이미 README만 있는 초기 커밋이 있으면
git fetch origin
git pull origin main --allow-unrelated-histories
# README.md 충돌이면 내용 본문을 맞춘 뒤
git add -A
git status
git commit -m "chore: connect local backend to origin"
git push -u origin main
```

## 기존 프로젝트와의 관계

- 레거시: `Desktop/믿고사 서버/mitgosa-server` (Express 단일 파일 + `src/crawlers`, `src/analyzers`)
- 신규: 본 폴더에서 Nest 모듈 구조로 이관했으며, 통계 파일은 실행 디렉터리의 `stats.json`을 사용합니다(기존과 동일).
