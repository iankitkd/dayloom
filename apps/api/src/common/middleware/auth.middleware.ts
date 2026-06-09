import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@/users/users.service';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private usersService: UsersService,
  ) { }

  async use(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const secret = this.configService.get<string>('JWT_ACCESS_SECRET') || 'defaultAccessSecret';
        const payload = await this.jwtService.verifyAsync(token, { secret });

        const user = await this.usersService.findById(payload.sub);
        if (user) {
          const { password, refreshToken, ...userWithoutSecrets } = user;
          req['user'] = userWithoutSecrets;
        }
      } catch (error) {
        // Silently continue; guards or controllers can enforce authentication if needed
      }
    }
    next();
  }
}
