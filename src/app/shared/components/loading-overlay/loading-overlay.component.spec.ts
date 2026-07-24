import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingOverlayComponent } from './loading-overlay.component';
import { LoadingService } from '../../../core/services/loading.service';

describe('LoadingOverlayComponent', () => {
  let fixture: ComponentFixture<LoadingOverlayComponent>;
  let loadingService: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [LoadingOverlayComponent] });
    fixture = TestBed.createComponent(LoadingOverlayComponent);
    loadingService = TestBed.inject(LoadingService);
    fixture.detectChanges();
  });

  function overlayElement(): Element | null {
    return (fixture.nativeElement as HTMLElement).querySelector('.loading-overlay');
  }

  it('is hidden while no request is in flight', () => {
    expect(overlayElement()).toBeNull();
  });

  it('appears once a request starts', () => {
    loadingService.increment();
    fixture.detectChanges();

    expect(overlayElement()).not.toBeNull();
  });

  it('disappears once the last outstanding request finishes', () => {
    loadingService.increment();
    loadingService.increment();
    fixture.detectChanges();

    loadingService.decrement();
    fixture.detectChanges();
    expect(overlayElement()).not.toBeNull();

    loadingService.decrement();
    fixture.detectChanges();
    expect(overlayElement()).toBeNull();
  });
});
