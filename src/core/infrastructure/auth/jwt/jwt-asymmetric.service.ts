import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MessageHelper } from '../../http/helpers/i18n-message.helper';
import * as jwt from 'jsonwebtoken';

export interface JwtPayload {
  sub: string;
  email: string;
  isSuperAdmin: boolean;
  type?: 'access' | 'refresh';
}

@Injectable()
export class JwtAsymmetricService {
  private readonly privateKey: string;
  private readonly publicKey: string;

  constructor(private readonly configService: ConfigService) {
    this.privateKey =
      this.configService.get<string>('JWT_PRIVATE_KEY') ||
      '-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0Y3...\n-----END RSA PRIVATE KEY-----';
    this.publicKey =
      this.configService.get<string>('JWT_PUBLIC_KEY') ||
      '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0Y3...\n-----END PUBLIC KEY-----';
  }

  signAccessToken(payload: Omit<JwtPayload, 'type'>): string {
    const fullPayload: JwtPayload = { ...payload, type: 'access' };
    return jwt.sign(fullPayload, this.privateKey, {
      algorithm: 'RS256',
      expiresIn: '15m',
    });
  }

  signRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
    const fullPayload: JwtPayload = { ...payload, type: 'refresh' };
    return jwt.sign(fullPayload, this.privateKey, {
      algorithm: 'RS256',
      expiresIn: '7d',
    });
  }

  verifyToken(token: string, lang?: string): JwtPayload {
    try {
      return jwt.verify(token, this.publicKey, {
        algorithms: ['RS256'],
      }) as JwtPayload;
    } catch (error) {
      throw new UnauthorizedException(
        MessageHelper.get('auth', 'token_invalid', lang),
      );
    }
  }
}
