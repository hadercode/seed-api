import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MessageHelper } from '../../http/helpers/i18n-message.helper';
import * as jwt from 'jsonwebtoken';

import { generateKeyPairSync } from 'crypto';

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
    const rawPrivate = this.configService.get<string>('JWT_PRIVATE_KEY');
    const rawPublic = this.configService.get<string>('JWT_PUBLIC_KEY');

    if (rawPrivate && rawPublic && !rawPrivate.includes('...')) {
      this.privateKey = rawPrivate.replace(/\\n/g, '\n');
      this.publicKey = rawPublic.replace(/\\n/g, '\n');
    } else {
      // Generación efímera en memoria para desarrollo/tests cuando no hay variables en .env
      const keyPair = generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      });
      this.privateKey = keyPair.privateKey;
      this.publicKey = keyPair.publicKey;
    }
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
