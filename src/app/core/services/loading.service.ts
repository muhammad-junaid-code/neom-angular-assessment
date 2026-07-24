import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly requestCount = new BehaviorSubject<number>(0);

  readonly isLoading$: Observable<boolean> = this.requestCount.pipe(
    map((count) => count > 0),
    distinctUntilChanged(),
  );

  increment(): void {
    this.requestCount.next(this.requestCount.value + 1);
  }

  decrement(): void {
    this.requestCount.next(Math.max(0, this.requestCount.value - 1));
  }
}
