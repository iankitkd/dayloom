import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@/users/users.service';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { OAuth2Client } from 'google-auth-library';
import * as bcryptjs from 'bcryptjs';
import { Role, User } from '@repo/db';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    const googleClientId = this.configService.get<string>('GOOGLE_CLIENT_ID') || '';
    this.googleClient = new OAuth2Client(googleClientId);
  }

  async signup(signupDto: SignupDto) {
    const existing = await this.usersService.findByEmail(signupDto.email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcryptjs.hash(signupDto.password, 10);
    const user = await this.usersService.create({
      email: signupDto.email,
      password: hashedPassword,
      firstName: signupDto.firstName,
      lastName: signupDto.lastName,
      avatarUrl: signupDto.avatarUrl,
      role: Role.USER,
    });

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return { user: this.excludePassword(user), ...tokens };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcryptjs.compare(loginDto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return { user: this.excludePassword(user), ...tokens };
  }

  async logout(userId: string) {
    await this.updateRefreshToken(userId, null);
    return { success: true };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Access denied');
    }

    const isMatch = await bcryptjs.compare(refreshToken, user.refreshToken);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  async googleLogin(idToken: string) {
    try {
      if (!idToken) {
        throw new UnauthorizedException('No ID token provided');
      }

      const webClientId = this.configService.get<string>('GOOGLE_CLIENT_ID') || '';
      const androidClientId = this.configService.get<string>('GOOGLE_ANDROID_CLIENT_ID') || '';
      const iosClientId = this.configService.get<string>('GOOGLE_IOS_CLIENT_ID') || '';

      // Verify Google ID token
      // Allow any of the configured client IDs as the audience
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: [webClientId, androidClientId, iosClientId].filter(Boolean),
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email) {
        throw new UnauthorizedException('Invalid Google token payload');
      }

      const { email, sub: googleId, given_name: firstName, family_name: lastName, picture: avatarUrl } = payload;

      let user = await this.usersService.findByGoogleId(googleId);
      if (!user) {
        user = await this.usersService.findByEmail(email);
        if (user) {
          user = await this.usersService.update(user.id, { googleId, avatarUrl });
        } else {
          user = await this.usersService.create({
            email,
            googleId,
            firstName,
            lastName,
            avatarUrl,
            role: Role.USER,
          });
        }
      }

      const authTokens = await this.getTokens(user.id, user.email, user.role);
      await this.updateRefreshToken(user.id, authTokens.refreshToken);
      return { user: this.excludePassword(user), ...authTokens };
    } catch (error) {
      throw new UnauthorizedException('Google authentication failed');
    }
  }

  private async getTokens(userId: string, email: string, role: Role) {
    const accessSecret = this.configService.get<string>('JWT_ACCESS_SECRET') || 'defaultAccessSecret';
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET') || 'defaultRefreshSecret';

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email, role },
        {
          secret: accessSecret,
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email, role },
        {
          secret: refreshSecret,
          expiresIn: '30d',
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string | null) {
    const hashed = refreshToken ? await bcryptjs.hash(refreshToken, 10) : null;
    await this.usersService.update(userId, { refreshToken: hashed });
  }

  private excludePassword(user: User) {
    const { password, refreshToken, ...result } = user;
    return result;
  }
}
