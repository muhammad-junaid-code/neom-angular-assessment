import { TestBed } from '@angular/core/testing';
import { LoadingService } from '../services/loading.service';
import { simulateFailingRequest, simulateRequest } from './simulate-request';

describe('simulateRequest', () => {
  let loading: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    loading = TestBed.inject(LoadingService);
  });

  function isLoading(): boolean {
    let value = false;
    loading.isLoading$.subscribe((v) => (value = v));
    return value;
  }

  it('does not touch the counter until something subscribes', () => {
    simulateRequest(loading, 'payload', 100);
    expect(isLoading()).toBe(false);
  });

  it('increments on subscribe and decrements once the payload resolves', (done) => {
    simulateRequest(loading, 'payload', 10).subscribe();
    expect(isLoading()).toBe(true);

    setTimeout(() => {
      expect(isLoading()).toBe(false);
      done();
    }, 50);
  });

  it('decrements even if the subscriber unsubscribes before the delay elapses', () => {
    const subscription = simulateRequest(loading, 'payload', 5000).subscribe();
    expect(isLoading()).toBe(true);

    subscription.unsubscribe();
    expect(isLoading()).toBe(false);
  });

  it('supports being subscribed to more than once without leaking the counter', (done) => {
    const request$ = simulateRequest(loading, 'payload', 10);

    request$.subscribe();
    setTimeout(() => {
      request$.subscribe();
      setTimeout(() => {
        expect(isLoading()).toBe(false);
        done();
      }, 50);
    }, 50);
  });
});

describe('simulateFailingRequest', () => {
  let loading: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    loading = TestBed.inject(LoadingService);
  });

  function isLoading(): boolean {
    let value = false;
    loading.isLoading$.subscribe((v) => (value = v));
    return value;
  }

  it('decrements the counter when the delayed request errors', (done) => {
    simulateFailingRequest(loading, 'boom', 10).subscribe({ error: () => undefined });
    expect(isLoading()).toBe(true);

    setTimeout(() => {
      expect(isLoading()).toBe(false);
      done();
    }, 50);
  });

  it('decrements even if the subscriber unsubscribes before the failure fires', () => {
    const subscription = simulateFailingRequest(loading, 'boom', 5000).subscribe({
      error: () => undefined,
    });
    expect(isLoading()).toBe(true);

    subscription.unsubscribe();
    expect(isLoading()).toBe(false);
  });
});
