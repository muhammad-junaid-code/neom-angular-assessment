import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorPanelComponent } from './error-panel.component';

describe('ErrorPanelComponent', () => {
  let fixture: ComponentFixture<ErrorPanelComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ErrorPanelComponent] });
    fixture = TestBed.createComponent(ErrorPanelComponent);
    fixture.componentRef.setInput('message', 'Something broke');
    fixture.detectChanges();
  });

  it('renders the provided message', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Something broke');
  });

  it('emits retry when the retry button is clicked', () => {
    const retrySpy = jasmine.createSpy('retry');
    fixture.componentInstance.retry.subscribe(retrySpy);

    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    button?.dispatchEvent(new Event('click'));

    expect(retrySpy).toHaveBeenCalled();
  });
});
