import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';

@Injectable()
export class JSendResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'status' in data) {
          const customStatusCode = data.statusCode;
          if (customStatusCode) {
            response.status(customStatusCode);
          } else if (data.status === 'fail' && response.statusCode < 400) {
            response.status(HttpStatus.BAD_REQUEST);
          } else if (data.status === 'error' && response.statusCode < 400) {
            response.status(HttpStatus.INTERNAL_SERVER_ERROR);
          }
          return data;
        }

        return {
          status: 'success',
          data,
        };
      }),
    );
  }
}
