import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Request,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request as ExpressRequest, Response } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

interface AuthBody {
  email: string;
  password: string;
}

const REFRESH_TOKEN_COOKIE = 'refreshToken';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  async register(@Body() body: AuthBody) {
    return this.authService.register(body.email, body.password);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: AuthBody,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken, email } = await this.authService.login(
      body.email,
      body.password,
    );

    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, cookieOptions);

    return { accessToken, email };
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
      | string
      | undefined;

    if (!refreshToken) throw new UnauthorizedException();

    const { accessToken, refreshToken: newRefreshToken, email } =
      await this.authService.refresh(refreshToken);

    res.cookie(REFRESH_TOKEN_COOKIE, newRefreshToken, cookieOptions);

    return { accessToken, email };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(200)
  async logout(
    @Request() req: { user: { id: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(req.user.id);
    res.clearCookie(REFRESH_TOKEN_COOKIE, { path: '/' });
    return { message: '로그아웃 됐습니다.' };
  }
}
