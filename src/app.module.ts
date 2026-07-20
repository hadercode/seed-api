import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { CoreModule } from './core/core.module';
import { GlobalExceptionFilter } from './core/infrastructure/http/filters/global-exception.filter';
import { JSendResponseInterceptor } from './core/infrastructure/http/interceptors/jsend-response.interceptor';
import { AuditInterceptor } from './core/infrastructure/audit/interceptors/audit.interceptor';
import { JwtAuthGuard } from './core/infrastructure/auth/guards/jwt-auth.guard';
import { RbacGuard } from './core/infrastructure/auth/guards/rbac.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: process.env.NODE_ENV === 'production'
        ? '.env.production'
        : '.env.development',
      isGlobal: true,
    }),
    CoreModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: JSendResponseInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
  ],
})
export class AppModule { }
