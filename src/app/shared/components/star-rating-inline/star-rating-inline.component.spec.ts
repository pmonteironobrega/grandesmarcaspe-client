import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StarRatingInlineComponent } from './star-rating-inline.component';

describe('StarRatingInlineComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StarRatingInlineComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('shows the fallback count before the resumo request returns', () => {
    const fixture = TestBed.createComponent(StarRatingInlineComponent);
    fixture.componentRef.setInput('clienteId', 1054);
    fixture.componentRef.setInput('fallbackNota', 3.8);
    fixture.componentRef.setInput('fallbackTotal', 1);
    fixture.detectChanges();

    const meta = fixture.nativeElement.querySelector('.rating-meta');
    expect(meta?.textContent).toContain('3.8');
    expect(meta?.textContent).toContain('1 avaliação');

    TestBed.inject(HttpTestingController)
      .match((request) => request.url.includes('/avaliacoes/resumo'))
      .forEach((request) => {
        request.flush({ media: 3.8, total: 1, distribuicao: {} });
      });
  });
});
