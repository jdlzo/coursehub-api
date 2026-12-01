import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { tap } from 'rxjs';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler) {
    const started = Date.now();
    const request = context
      .switchToHttp()
      .getRequest<{ method?: string; originalUrl?: string }>();

    return next.handle().pipe(
      tap(() => {
        this.logger.log(
          `${request?.method ?? '?'} ${request?.originalUrl ?? '?'} - ${
            Date.now() - started
          }ms`,
        );
      }),
    );
  }
}
