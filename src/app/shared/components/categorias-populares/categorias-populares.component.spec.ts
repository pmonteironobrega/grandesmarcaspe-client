import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { CategoriasPopularesComponent } from './categorias-populares.component';
import { LocationStateService } from '../../../core/services/location-state.service';

describe('CategoriasPopularesComponent', () => {
  let fixture: ComponentFixture<CategoriasPopularesComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CategoriasPopularesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'c/:categoria/:uf', component: CategoriasPopularesComponent },
          { path: '', component: CategoriasPopularesComponent },
        ]),
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.match(() => true).forEach((request) => request.flush([]));
    localStorage.clear();
  });

  it('requests the UF from the URL, not the UF stored in the browser', async () => {
    TestBed.inject(LocationStateService).setUf('RJ');
    await TestBed.inject(Router).navigateByUrl('/c/academias/pe');

    fixture = TestBed.createComponent(CategoriasPopularesComponent);
    fixture.detectChanges();

    const request = http.expectOne((req) => req.url.startsWith('/catalog/categorias-populares'));
    expect(request.request.url).toContain('uf=pe');
    request.flush([{ id: 1, nome: 'academias', slug: 'academias' }]);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/c/academias/pe');
    expect(link?.textContent).toContain('Academias');
  });

  it('starts from PE on the home URL even when another UF is stored', async () => {
    localStorage.setItem('gmpe-uf', 'RJ');
    await TestBed.inject(Router).navigateByUrl('/');

    fixture = TestBed.createComponent(CategoriasPopularesComponent);
    fixture.detectChanges();

    const requests = http.match((req) => req.url.startsWith('/catalog/categorias-populares'));
    expect(requests[0].request.url).toContain('uf=pe');
    requests.forEach((request) => request.flush([]));
  });
});
