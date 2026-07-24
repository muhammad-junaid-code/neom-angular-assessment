import { Observable, defer, throwError, timer } from 'rxjs';
import { finalize, map, switchMap } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';
import { ApiError } from '../models/api-error.model';

export function simulateRequest<T>(
  loading: LoadingService,
  payload: T,
  delayMs: number,
): Observable<T> {
  return defer(() => {
    loading.increment();
    return timer(delayMs).pipe(
      map(() => payload),
      finalize(() => loading.decrement()),
    );
  });
}

export function simulateFailingRequest(
  loading: LoadingService,
  message: string,
  delayMs: number,
): Observable<never> {
  return defer(() => {
    loading.increment();
    return timer(delayMs).pipe(
      switchMap(() => throwError(() => new ApiError(message))),
      finalize(() => loading.decrement()),
    );
  });
}
