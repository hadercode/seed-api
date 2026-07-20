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
  roles?: string[];
  permissions?: string[];
  iss?: string;
  aud?: string;
}

@Injectable()
export class JwtAsymmetricService {
  private readonly publicKey: string;
  private readonly privateKeyDev?: string;

  constructor(private readonly configService: ConfigService) {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    const rawPublic = this.configService.get<string>('JWT_PUBLIC_KEY');

    if (rawPublic && !rawPublic.includes('...')) {
      this.publicKey = rawPublic.replace(/\\n/g, '\n');
    } else {
      if (nodeEnv === 'production') {
        throw new Error(
          'Missing JWT_PUBLIC_KEY in production environment for RS256 token verification.',
        );
      }
      // Generación efímera en memoria (Clave Pública y Privada) solo para desarrollo local y pruebas
      const keyPair = generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      });
      this.publicKey = keyPair.publicKey;
      this.privateKeyDev = keyPair.privateKey;
    }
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

  // Métodos auxiliares para firmas efímeras en desarrollo local y suites de prueba
  signAccessToken(payload: Omit<JwtPayload, 'type'>): string {
    if (!this.privateKeyDev) {
      throw new Error(
        'Token signing is disabled in Resource Server mode. Tokens must be issued by the central Identity Server.',
      );
    }
    const fullPayload: JwtPayload = { ...payload, type: 'access' };
    return jwt.sign(fullPayload, this.privateKeyDev, {
      algorithm: 'RS256',
      expiresIn: '15m',
    });
  }

  signRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
    if (!this.privateKeyDev) {
      throw new Error(
        'Token signing is disabled in Resource Server mode. Tokens must be issued by the central Identity Server.',
      );
    }
    const fullPayload: JwtPayload = { ...payload, type: 'refresh' };
    return jwt.sign(fullPayload, this.privateKeyDev, {
      algorithm: 'RS256',
      expiresIn: '7d',
    });
  }
}
