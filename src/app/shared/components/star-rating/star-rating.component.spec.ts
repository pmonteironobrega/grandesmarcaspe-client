import { TestBed } from '@angular/core/testing';
import { StarRatingComponent } from './star-rating.component';

describe('StarRatingComponent', () => {
  for (const [total, label] of [[1, '1 avaliação'], [2, '2 avaliações']] as const) {
    it(`shows "${label}"`, () => {
      const fixture = TestBed.createComponent(StarRatingComponent);
      fixture.componentRef.setInput('total', total);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.rating-meta').textContent.trim()).toBe(label);
    });
  }
});
