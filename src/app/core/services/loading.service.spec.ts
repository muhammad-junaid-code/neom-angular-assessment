import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  function latestValue(): boolean {
    let value = false;
    service.isLoading$.subscribe((v) => (value = v));
    return value;
  }

  it('starts idle', () => {
    expect(latestValue()).toBe(false);
  });

  it('becomes loading after a single increment', () => {
    service.increment();
    expect(latestValue()).toBe(true);
  });

  it('stays loading while any request is still outstanding', () => {
    service.increment();
    service.increment();
    service.decrement();
    expect(latestValue()).toBe(true);
  });

  it('goes idle once the counter reaches zero', () => {
    service.increment();
    service.increment();
    service.decrement();
    service.decrement();
    expect(latestValue()).toBe(false);
  });

  it('never goes negative when decrement is called more than increment', () => {
    service.decrement();
    service.decrement();
    service.increment();
    expect(latestValue()).toBe(true);
  });

  it('emits distinct values only when the loading state actually changes', () => {
    const emissions: boolean[] = [];
    service.isLoading$.subscribe((v) => emissions.push(v));

    service.increment();
    service.increment();
    service.decrement();
    service.decrement();

    expect(emissions).toEqual([false, true, false]);
  });
});
