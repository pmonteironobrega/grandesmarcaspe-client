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

  it('fills stars from the rounded public rating', () => {
    const fixture = TestBed.createComponent(StarRatingComponent);
    fixture.componentRef.setInput('media', 3.8);
    fixture.componentRef.setInput('total', 1);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();

    const filled = fixture.nativeElement.querySelectorAll('.star-btn--filled');
    expect(filled.length).toBe(4);
    expect(fixture.nativeElement.querySelector('.rating-meta').textContent).toContain('3.8');
  });
});
