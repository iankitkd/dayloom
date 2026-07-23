import { Injectable, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerLimitDetail, ThrottlerRequest } from '@nestjs/throttler';
import { AI_DAILY_LIMIT } from '@/common/constants/ai.constants';
import { isAiRoute, isAuthRoute } from '@/common/constants/routes.constants';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, throttler } = requestProps;
    const req = context.switchToHttp().getRequest();
    const url = req?.url || req?.originalUrl || '';

    const isAi = isAiRoute(url);
    const isAuth = isAuthRoute(url);

    // Skip 'ai' throttler evaluation for non-AI routes
    if (throttler?.name === 'ai' && !isAi) {
      return true;
    }

    // Skip 'auth' throttler evaluation for non-Auth routes
    if (throttler?.name === 'auth' && !isAuth) {
      return true;
    }

    return super.handleRequest(requestProps);
  }

  protected async getTracker(req: Record<string, any>): Promise<string> {
    // Consistently track rate limits by authenticated User ID when available, falling back to IP address
    const userId = req.user?.id || req['user']?.id;
    if (userId) {
      return `user_${userId}`;
    }
    return req.ip || req.headers?.['x-forwarded-for'] || 'anonymous';
  }

  protected async throwThrottlingException(
    context: ExecutionContext,
    throttlerLimitDetail?: ThrottlerLimitDetail,
  ): Promise<void> {
    const req = context.switchToHttp().getRequest();
    const url = req?.url || req?.originalUrl || '';

    const isAi = isAiRoute(url);
    const isAuth = isAuthRoute(url);

    if (isAi) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `Daily AI usage limit reached (${AI_DAILY_LIMIT} requests per day). Please try again tomorrow!`,
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (isAuth) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many authentication attempts. Please try again after some time.',
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    throw new HttpException(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message: 'Rate limit exceeded. Please slow down and try again later.',
        error: 'Too Many Requests',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
