import { PlatformLocation } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { makeStateKey, TransferState } from '@angular/core';
import { GoogleTagsService } from '../../core/services/google-tags.service';
import { ADSENSE_SLOTS } from '../../core/constants/adsense';
import { CatalogService } from '../../core/services/catalog.service';
import { ClienteListItem } from '../../core/models/cliente-list-item.model';
import { environment } from '../../../environments/environment';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('places home ads before, between and after Mais Acessados, and after the advertise banner', () => {
    const previousClient = environment.adsenseClient;
    const previousSite = environment.siteUrl;
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';
    // Without this the test downloads the real AdSense script, whose errors hit other tests.
    spyOn(TestBed.inject(GoogleTagsService), 'scheduleAd');
    spyOnProperty(TestBed.inject(PlatformLocation), 'hostname', 'get').and.returnValue(
      'www.grandesmarcaspe.com.br',
    );

    const http = TestBed.inject(HttpTestingController);
    try {
      fixture.detectChanges();
      http.expectOne((request) => request.url.startsWith('/catalog/destaques')).flush(
        Array.from({ length: 6 }, (_, index) => ({
          id: index + 1,
          slug: `empresa-${index + 1}`,
          nome: `Empresa ${index + 1}`,
          slogan: null,
          avaliacao: 0,
          categoria: { id: 1, nome: 'Academias', slug: 'academias' },
          plano: null,
          endereco: null,
          imagemPrincipal: null,
        })),
      );
      http.match((request) => request.url.startsWith('/catalog/categorias-populares')).forEach((request) => {
        request.flush([]);
      });
      fixture.detectChanges();

      const root = fixture.nativeElement as HTMLElement;
      const h1 = root.querySelector('h1');
      expect(h1?.textContent).toContain('Grandes Marcas PE');
      expect(h1?.classList.contains('sr-only')).toBeFalse();
      const heading = root.querySelector('h2');
      expect(
        heading?.closest('.row')?.previousElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot'),
      ).toBe(ADSENSE_SLOTS.home01);
      expect(
        heading?.closest('.row')?.previousElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-format'),
      ).toBe('horizontal');

      const cards = [...root.querySelectorAll('app-empreendimento')];
      expect(
        cards[2].parentElement?.nextElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot'),
      ).toBe(ADSENSE_SLOTS.home02);

      const section = root.querySelector('section.section-acessados');
      expect(section?.nextElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot')).toBe(
        ADSENSE_SLOTS.home03,
      );

      const anuncie = root.querySelector('app-anuncie');
      expect(anuncie?.nextElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot')).toBe(
        ADSENSE_SLOTS.home04,
      );
    } finally {
      environment.adsenseClient = previousClient;
      environment.siteUrl = previousSite;
      http.match(() => true).forEach((request) => request.flush([]));
    }
  });

  it('reuses the highlights the server rendered, so the first client view keeps the ad slots', () => {
    const destaques = spyOn(TestBed.inject(CatalogService), 'getDestaques').and.callThrough();
    const item = {
      id: 99,
      slug: 'do-servidor',
      nome: 'Do Servidor',
      slogan: null,
      avaliacao: 0,
      categoria: { id: 1, nome: 'Academias', slug: 'academias' },
      plano: null,
      endereco: null,
      imagemPrincipal: null,
    } as unknown as ClienteListItem;
    TestBed.inject(TransferState).set(makeStateKey<ClienteListItem[]>('home-destaques'), [item]);

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBeFalse();
    expect(fixture.componentInstance.clientes()).toEqual([item]);
    expect(destaques).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Do Servidor');

    TestBed.inject(HttpTestingController)
      .match((request) => request.url.startsWith('/catalog/categorias-populares'))
      .forEach((request) => request.flush([]));
  });
});
