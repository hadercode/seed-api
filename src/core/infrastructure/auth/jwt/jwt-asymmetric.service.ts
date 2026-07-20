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
    const rawPrivate = this.configService.get<string>('JWT_PRIVATE_KEY');
    const rawPublic = this.configService.get<string>('JWT_PUBLIC_KEY');

    const defaultPrivateKey =
      '-----BEGIN PRIVATE KEY-----\n' +
      'MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDiKIBxT+7PQqEM\n' +
      '9RND7m+cLcFNsozUFQlVZ3ClFjZjGH3McHR8jI5Ud6G5S4cJ7hXNz4wcP8EbN+RY\n' +
      'SaCQ8hnjJWT3q9W/S8GTgdabYpQ6XFBWhRe5I6IQ1tecTTrywi+ZGdTimjxpKF8A\n' +
      '3Gp3y6VVjpXVgniinKd2C4leUuRB6NMVhb9a7OYFbE0I1VnowVhMGxpVHhFPC5Yd\n' +
      'yJmr3H5IPj9W1Q1TzmgVkrTcagf/1n57EnHh6eRwzDjuW6gu/dD4fR8/jTOkaEnC\n' +
      'ARzfA8xlc3ifaGVakyes71H6axPaPLb1lxVyYGQs0WOQ4R061/VAdRSTxWRawL9X\n' +
      'eA64NygJAgMBAAECggEAIFyvVIedoqbkKNiA8z2RVwXtHVMpd8ey2De/FMCC89cz\n' +
      'WSfWY2QxkcC0sbEvF6qsEBFc+UXeOijbUg7nHRanwas+MXqzUXZjstnnfcCzeU5w\n' +
      'aJEO/f0tWb+Ehuc+QjKrYPsjTXHIpzuRrKvdyFqpw/5tTmonHQ3RoMCx3X97Djsf\n' +
      '2jgYdWTNITTtAZw75PK07ftkvcyFAa5aajvAgZ+zUcwiyubG90+fZBV/N1oo4vjO\n' +
      'mvxkM/m0gMqGoedK0zj55W0TgiPpxmr8FqLFr5LEgyrEVHQwHnp+j784NL6FKG+X\n' +
      '0C/FTKjwqfO76QCBYKOtogTt0Dpogu0oAINAlS+tqQKBgQD71iWEU10A8T/wj66m\n' +
      'EASYnaN3IoLViMXgLy5VRLf0dtSwnGHJxEZGVjrlUZvrymHRUz8Yx63MH88Bx4yF\n' +
      'FGobkWdzCQ/2YiNr1pfjYaF466aUKeloQXFjyxpQNMUyD/9Z1098WN8A74fxGmK1\n' +
      'nU8Kiu1uQELRC4oO77bwwHoshwKBgQDl5a0jPVv1uvZONYcT5zBU34pKHokH9SIO\n' +
      'lGfa4tnvRVWPMP1XKH5JEIC43JtUW2iDVz3+9Gb+iJgeoFdxb1CwXm6Vd78/fP5Q\n' +
      'sMBnxxN8wIWMoq/yDTaXpyXBZ486NY3+umFvmFM3z7O/wCHaug9FEtGhtWT22xjo\n' +
      's+GgVKc67wKBgDRBoHFP1wmeBdWGCwh8ZGfCtiu/ZoSmp+C4CZY59y3sBoBLQuNa\n' +
      'LfbkZ74z6/XGffuwmXQr4v1rUEofPSJUNRxZVK0DIWPPw2faFJRjKt1rkJpIBB3V\n' +
      'DpFVkLU57f1QYn0i92RnEIciLQQzpG3pIYCfiVsKTJMSIOiuhzh3yCI7AoGBALRy\n' +
      'QiOW1cdaqFlayltk6xqzGuhybzw/vCuVcK7twAF+elmaKj9vGTBgM6jl/0WHOdFd\n' +
      'eNvVGcJPlJb1Y601oi/M7x+CjipXAYZ0NZE/QJx6wFhSmadzl5YRLCFSF6mov3tg\n' +
      '73mYJjl4Xa30MJ5ty+57hu9WYZkg/7wm9MHTsC8hAoGBAIfeOf9VtcSKPNIPfn2t\n' +
      '2+YC7wrV0MAC8ZQei5GLK0pGV63rn0bRkZbsYCTRiQhuM0Fuy7xpsEXq8czBeb8D\n' +
      '4YOT+xEoQ8NLdwzBNcxJvV8FFK6tOM+0qDxZasQY/0Zn6RXFMaIphYcrt/7Z71rP\n' +
      '0fUqm1Y5M3dChI4NFJXlt4Nm\n' +
      '-----END PRIVATE KEY-----';

    const defaultPublicKey =
      '-----BEGIN PUBLIC KEY-----\n' +
      'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4iiAcU/uz0KhDPUTQ+5v\n' +
      'nC3BTbKM1BUJVWdwpRY2Yxh9zHB0fIyOVHehuUuHCe4Vzc+MHD/BGzfkWEmgkPIZ\n' +
      '4yVk96vVv0vBk4HWm2KUOlxQVoUXuSOiENbXnE068sIvmRnU4po8aShfANxqd8ul\n' +
      'VY6V1YJ4opyndguJXlLkQejTFYW/WuzmBWxNCNVZ6MFYTBsaVR4RTwuWHciZq9x+\n' +
      'SD4/VtUNU85oFZK03GoH/9Z+exJx4enkcMw47luoLv3Q+H0fP40zpGhJwgEc3wPM\n' +
      'ZXN4n2hlWpMnrO9R+msT2jy29ZcVcmBkLNFjkOEdOtf1QHUUk8VkWsC/V3gOuDco\n' +
      'CQIDAQAB\n' +
      '-----END PUBLIC KEY-----';

    if (rawPrivate && rawPublic && !rawPrivate.includes('...')) {
      this.privateKey = rawPrivate.replace(/\\n/g, '\n');
      this.publicKey = rawPublic.replace(/\\n/g, '\n');
    } else {
      this.privateKey = defaultPrivateKey;
      this.publicKey = defaultPublicKey;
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
