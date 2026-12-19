import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable, tap } from "rxjs";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const label = `${req.method} ${req.url}`;
    const start = Date.now();
    return next.handle().pipe(tap(() => console.log(`[handler] ${label} ${Date.now() - start}ms`)));
  }
}
