import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Headers,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../infrastructure/auth/decorators/public.decorator';
import { CurrentUser } from '../../infrastructure/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../infrastructure/auth/guards/jwt-auth.guard';
import { JwtAsymmetricService } from '../../infrastructure/auth/jwt/jwt-asymmetric.service';
import type { JwtPayload } from '../../infrastructure/auth/jwt/jwt-asymmetric.service';
import { LoginUseCase } from '../../application/auth/login.use-case';
import { RequestPasswordResetUseCase } from '../../application/auth/request-password-reset.use-case';
import { ResetPasswordUseCase } from '../../application/auth/reset-password.use-case';
import { LoginDto } from '../dtos/login.dto';
import { RequestPasswordResetDto } from '../dtos/request-password-reset.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { Responses } from '../../infrastructure/http/helpers/responses.helper';
import { MessageHelper } from '../../infrastructure/http/helpers/i18n-message.helper';

@ApiTags('Auth')
@ApiHeader({
  name: 'accept-language',
  description: 'Idioma preferido para la respuesta (es / en)',
  required: false,
})
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly jwtService: JwtAsymmetricService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión y obtener tokens JWT RS256' })
  @ApiResponse({
    status: 200,
    description: 'Inicio de sesión exitoso con par de tokens.',
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales inválidas o cuenta inactiva.',
  })
  @ApiResponse({
    status: 403,
    description: 'Acceso denegado. Dirección IP bloqueada.',
  })
  @ApiResponse({
    status: 429,
    description:
      'Demasiadas peticiones. Límite de seguridad alcanzado (máx 5/min).',
  })
  async login(
    @Body() dto: LoginDto,
    @Headers('accept-language') acceptLang?: string,
    @Headers('x-lang') xLang?: string,
  ) {
    const lang = xLang || acceptLang;
    const result = await this.loginUseCase.execute({
      email: dto.email,
      passwordRaw: dto.password,
      lang,
    });

    const accessToken = this.jwtService.signAccessToken({
      sub: result.userId,
      email: result.email,
      isSuperAdmin: result.isSuperAdmin,
    });

    const refreshToken = this.jwtService.signRefreshToken({
      sub: result.userId,
      email: result.email,
      isSuperAdmin: result.isSuperAdmin,
    });

    return Responses.ok(
      {
        accessToken,
        refreshToken,
        user: {
          id: result.userId,
          email: result.email,
          firstName: result.firstName,
          lastName: result.lastName,
          isSuperAdmin: result.isSuperAdmin,
        },
      },
      MessageHelper.get('auth', 'login_success', lang),
    );
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('forgot-password')
  @ApiOperation({ summary: 'Solicitar enlace de recuperación de contraseña' })
  @ApiResponse({
    status: 200,
    description: 'Enlace enviado si el correo existe.',
  })
  @ApiResponse({
    status: 429,
    description: 'Demasiadas peticiones. Límite alcanzado.',
  })
  async forgotPassword(
    @Body() dto: RequestPasswordResetDto,
    @Headers('accept-language') acceptLang?: string,
    @Headers('x-lang') xLang?: string,
  ) {
    const lang = xLang || acceptLang;
    const result = await this.requestPasswordResetUseCase.execute({
      email: dto.email,
      lang,
    });

    return Responses.ok({ resetTokenDemo: result.token }, result.message);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Restablecer la contraseña con token único' })
  @ApiResponse({
    status: 200,
    description: 'Contraseña actualizada exitosamente.',
  })
  @ApiResponse({ status: 400, description: 'Token inválido o expirado.' })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Headers('accept-language') acceptLang?: string,
    @Headers('x-lang') xLang?: string,
  ) {
    const lang = xLang || acceptLang;
    await this.resetPasswordUseCase.execute({
      tokenRaw: dto.token,
      newPasswordRaw: dto.newPassword,
      lang,
    });

    return Responses.ok(
      null,
      MessageHelper.get('auth', 'reset_password_success', lang),
    );
  }

  @ApiBearerAuth('bearer-jwt')
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Obtener datos del usuario en sesión activa' })
  @ApiResponse({ status: 200, description: 'Perfil obtenido exitosamente.' })
  @ApiResponse({
    status: 401,
    description: 'Token no enviado, alterado o caducado.',
  })
  me(
    @CurrentUser() user: JwtPayload,
    @Headers('accept-language') acceptLang?: string,
    @Headers('x-lang') xLang?: string,
  ) {
    const lang = xLang || acceptLang;
    return Responses.ok(
      user,
      MessageHelper.get('auth', 'profile_success', lang),
    );
  }
}
