import { PlatformLocation } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';

import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { provideRouter, Router } from '@angular/router';

import { CategoriaListComponent } from './categoria-list.component';
import { GoogleTagsService } from '../../core/services/google-tags.service';
import { ADSENSE_SLOTS } from '../../core/constants/adsense';
import { LocationStateService } from '../../core/services/location-state.service';
import { environment } from '../../../environments/environment';

describe('CategoriaListComponent', () => {
  let component: CategoriaListComponent;

  let fixture: ComponentFixture<CategoriaListComponent>;

  let httpMock: HttpTestingController;

  let router: Router;

  const flushCategoriasPopulares = (): void => {
    const req = httpMock.expectOne((request) =>
      request.url.startsWith('/catalog/categorias-populares'),
    );
    req.flush([]);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriaListComponent],

      providers: [
        provideHttpClient(),

        provideHttpClientTesting(),

        provideRouter([
          { path: 'c/:categoriaSlug/:a', component: CategoriaListComponent },
          { path: 'c/:categoriaSlug/:a/:b', component: CategoriaListComponent },
        ]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(CategoriaListComponent);

    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load listagem for categoria + uf + page query param', async () => {
    await router.navigateByUrl('/c/academias/pe?page=2');
    fixture.detectChanges();

    const req = httpMock.expectOne('/c/academias/pe?page=2');
    expect(req.request.method).toBe('GET');
    req.flush({
      data: [],
      meta: {
        page: 2,
        perPage: 10,
        total: 0,
        totalPages: 0,
        filters: { categoria: 'academias', uf: 'pe', cidade: null, bairro: null },
      },
    });
    flushCategoriasPopulares();

    expect(component.listagem()?.meta.page).toBe(2);
  });

  it('should load listagem for categoria + cidade + uf', async () => {
    await router.navigateByUrl('/c/academias/recife/pe');
    fixture.detectChanges();

    const req = httpMock.expectOne('/c/academias/recife/pe');
    expect(req.request.method).toBe('GET');
    req.flush({
      data: [],
      meta: {
        page: 1,
        perPage: 10,
        total: 0,
        totalPages: 0,
        filters: { categoria: 'academias', uf: 'pe', cidade: 'recife', bairro: null },
      },
    });
    flushCategoriasPopulares();

    expect(component.listagem()?.meta.filters.cidade).toBe('recife');
  });

  it('switches the header UF to the listing UF', async () => {
    localStorage.removeItem('gmpe-uf');
    await router.navigateByUrl('/c/academias/sp');
    fixture.detectChanges();

    httpMock.expectOne('/c/academias/sp').flush({
      data: [],
      meta: {
        page: 1,
        perPage: 10,
        total: 0,
        totalPages: 0,
        filters: { categoria: 'academias', uf: 'sp', cidade: null, bairro: null },
      },
    });
    flushCategoriasPopulares();

    expect(TestBed.inject(LocationStateService).uf()).toBe('SP');
    localStorage.removeItem('gmpe-uf');
  });

  it('sends a page past the end back to the first page', async () => {
    await router.navigateByUrl('/c/supermercados/vitoria-de-santo-antao/pe?page=15');
    fixture.detectChanges();

    httpMock.expectOne('/c/supermercados/vitoria-de-santo-antao/pe?page=15').flush({
      data: [],
      meta: {
        page: 15,
        perPage: 10,
        total: 23,
        totalPages: 3,
        filters: {
          categoria: 'supermercados',
          uf: 'pe',
          cidade: 'vitoria-de-santo-antao',
          bairro: null,
        },
      },
    });
    flushCategoriasPopulares();
    await fixture.whenStable();

    expect(router.url.split('?')[0]).toBe('/c/supermercados/vitoria-de-santo-antao/pe');
    httpMock.expectOne('/c/supermercados/vitoria-de-santo-antao/pe').flush({
      data: [],
      meta: {
        page: 1,
        perPage: 10,
        total: 23,
        totalPages: 3,
        filters: {
          categoria: 'supermercados',
          uf: 'pe',
          cidade: 'vitoria-de-santo-antao',
          bairro: null,
        },
      },
    });
    httpMock.match(() => true).forEach((req) => req.flush([]));
  });

  it('places category ads above the list, after the 3rd and 7th companies, below pagination, and after popular categories', async () => {
    const previousClient = environment.adsenseClient;
    const previousSite = environment.siteUrl;
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';
    // Without this the test downloads the real AdSense script, whose errors hit other tests.
    spyOn(TestBed.inject(GoogleTagsService), 'scheduleAd');
    spyOnProperty(TestBed.inject(PlatformLocation), 'hostname', 'get').and.returnValue(
      'www.grandesmarcaspe.com.br',
    );

    try {
      await router.navigateByUrl('/c/academias/pe');
      fixture.detectChanges();

      httpMock.expectOne('/c/academias/pe').flush({
        data: Array.from({ length: 20 }, (_, index) => ({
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
        meta: {
          page: 1,
          perPage: 20,
          total: 40,
          totalPages: 2,
          filters: { categoria: 'academias', uf: 'pe', cidade: null, bairro: null },
        },
      });
      flushCategoriasPopulares();
      fixture.detectChanges();

      const slots = [...fixture.nativeElement.querySelectorAll('ins.adsbygoogle')].map(
        (ins: Element) => ins.getAttribute('data-ad-slot'),
      );
      expect(slots).toEqual([
        ADSENSE_SLOTS.categorias01,
        ADSENSE_SLOTS.categorias02,
        ADSENSE_SLOTS.categorias03,
        ADSENSE_SLOTS.categorias04,
        ADSENSE_SLOTS.categorias05,
      ]);

      const cards = [...fixture.nativeElement.querySelectorAll('app-empreendimento')];
      const adAfterThird = cards[2].parentElement?.nextElementSibling?.querySelector('ins.adsbygoogle');
      const adAfterSeventh = cards[6].parentElement?.nextElementSibling?.querySelector('ins.adsbygoogle');
      expect(adAfterThird?.getAttribute('data-ad-slot')).toBe(ADSENSE_SLOTS.categorias02);
      expect(adAfterSeventh?.getAttribute('data-ad-slot')).toBe(ADSENSE_SLOTS.categorias03);

      const pagination = fixture.nativeElement.querySelector('nav[aria-label="Paginação"]');
      expect(pagination?.nextElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot')).toBe(
        ADSENSE_SLOTS.categorias04,
      );

      const popular = fixture.nativeElement.querySelector('app-categorias-populares');
      expect(popular?.nextElementSibling?.querySelector('ins.adsbygoogle')?.getAttribute('data-ad-slot')).toBe(
        ADSENSE_SLOTS.categorias05,
      );
    } finally {
      environment.adsenseClient = previousClient;
      environment.siteUrl = previousSite;
    }
  });

  it('buildListRoute should keep page in queryParams, not path commands', () => {
    const route = component.buildListRoute(
      { categoria: 'academias', uf: 'pe', cidade: null, bairro: null },
      2,
    );

    expect(route.commands).toEqual(['/c', 'academias', 'pe']);
    expect(route.queryParams).toEqual({ page: '2' });
  });
});
