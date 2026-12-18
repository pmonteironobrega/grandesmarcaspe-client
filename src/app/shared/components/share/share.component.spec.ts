import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ShareComponent } from './share.component';

describe('ShareComponent', () => {
  let fixture: ComponentFixture<ShareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShareComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    spyOnProperty(TestBed.inject(Router), 'url', 'get').and.returnValue('/r/loja/recife/pe?utm=x');
    fixture = TestBed.createComponent(ShareComponent);
    fixture.detectChanges();
  });

  it('links each network to the page URL, without the query', () => {
    const page = encodeURIComponent(`${environment.siteUrl.replace(/\/$/, '')}/r/loja/recife/pe`);
    const links: HTMLAnchorElement[] = [...fixture.nativeElement.querySelectorAll('a')];

    expect(links.length).toBe(3);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:/);
      expect(link.href.endsWith(`=${page}`)).toBeTrue();
      expect(link.querySelector('img')?.alt).toContain('Compartilhar no');
    }
  });

  it('opens and closes with the button', () => {
    const button = fixture.nativeElement.querySelector('button');
    const menu = fixture.nativeElement.querySelector('.share-icons');
    expect(menu.hidden).toBeTrue();

    button.click();
    fixture.detectChanges();
    expect(menu.hidden).toBeFalse();
    expect(button.getAttribute('aria-expanded')).toBe('true');

    button.click();
    fixture.detectChanges();
    expect(menu.hidden).toBeTrue();
  });
});
