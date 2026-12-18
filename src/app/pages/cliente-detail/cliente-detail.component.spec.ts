import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';

import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { of } from 'rxjs';

import { ClienteDetailComponent } from './cliente-detail.component';
import { makeStateKey, TransferState } from '@angular/core';
import { ClienteDetail } from '../../core/models/cliente-detail.model';
import { ClienteListItem } from '../../core/models/cliente-list-item.model';
import { PaginatedClientes } from '../../core/models/paginated-response.model';
import { CatalogService } from '../../core/services/catalog.service';
import { LocationStateService } from '../../core/services/location-state.service';



describe('ClienteDetailComponent', () => {

  let component: ClienteDetailComponent;

  let fixture: ComponentFixture<ClienteDetailComponent>;



  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [ClienteDetailComponent],

      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],

    }).compileComponents();



    fixture = TestBed.createComponent(ClienteDetailComponent);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });



  it('should create', () => {

    expect(component).toBeTruthy();

  });

});

describe('ClienteDetailComponent UF do header', () => {
  const endereco = {
    logradouro: 'Rua Exemplo',
    numero: '100',
    complemento: null,
    cep: null,
    latitude: null,
    longitude: null,
    uf: { id: 25, nome: 'São Paulo', sigla: 'sp' },
    cidade: { id: 1, nome: 'Cidade Exemplo', slug: 'cidade-exemplo' },
    bairro: { id: 2, nome: 'Bairro Exemplo', slug: 'bairro-exemplo' },
  };

  const detail = {
    id: 1,
    slug: 'cliente-exemplo',
    nome: 'Cliente Exemplo',
    slogan: null,
    descricao: null,
    subdescricao: null,
    email: null,
    site: null,
    dataCadastro: null,
    avaliacao: 0,
    cartaoDesconto: null,
    categoria: { id: 3, nome: 'academias', slug: 'academias' },
    plano: null,
    endereco,
    enderecos: [endereco],
    telefones: [],
    imagens: [],
    tags: [],
  } as unknown as ClienteDetail;

  beforeEach(async () => {
    localStorage.removeItem('gmpe-uf');

    await TestBed.configureTestingModule({
      imports: [ClienteDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(
              convertToParamMap({
                clienteSlug: 'cliente-exemplo',
                cidadeSlug: 'cidade-exemplo',
                bairroSlug: 'bairro-exemplo',
                uf: 'sp',
              }),
            ),
          },
        },
        {
          provide: CatalogService,
          useValue: {
            getClienteDetail: () => of(detail),
            getClientesByLegacyPath: () => of({ data: [] }),
            getCategoriasPopulares: () => of([]),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.removeItem('gmpe-uf');
  });

  it('only shows the CEP label when there is a CEP', () => {
    const component = TestBed.createComponent(ClienteDetailComponent).componentInstance;
    const format = (cep: string | null) =>
      component.formatEndereco({ ...detail, endereco: { ...endereco, cep } } as unknown as ClienteDetail);

    expect(format(null)).not.toContain('CEP');
    expect(format('')).not.toContain('CEP');
    expect(format('50000-000')).toContain('CEP: 50000-000');
  });

  it('switches the header UF to the establishment UF', () => {
    const locationState = TestBed.inject(LocationStateService);
    expect(locationState.uf()).toBe('PE');

    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ClienteDetailComponent);
    fixture.detectChanges();
    http.match((request) => request.url.includes('/avaliacoes/resumo')).forEach((request) => {
      request.flush({ media: 0, total: 0, distribuicao: {} });
    });

    expect(locationState.uf()).toBe('SP');
    expect(localStorage.getItem('gmpe-uf')).toBe('SP');

    const lugar = fixture.nativeElement.querySelector('h2');
    expect(lugar?.textContent?.trim()).toBe('Academias em Bairro Exemplo, Cidade Exemplo');
  });

  it('lists the companies of the cidade first and asks for the UF only when they are few', () => {
    const catalog = TestBed.inject(CatalogService);
    const empresas = (from: number, count: number) =>
      of({
        data: Array.from({ length: count }, (_, index) => ({ id: from + index, slug: `e-${from + index}` })),
      } as unknown as PaginatedClientes);
    const listagem = spyOn(catalog, 'getClientesByLegacyPath');

    listagem.and.returnValue(empresas(10, 8));
    const cheia = TestBed.createComponent(ClienteDetailComponent).componentInstance;
    cheia.ngOnInit();
    expect(listagem).toHaveBeenCalledTimes(1);
    expect(cheia.relacionados().map((item) => item.id)).toEqual([10, 11, 12, 13, 14, 15]);

    listagem.calls.reset();
    listagem.and.returnValues(empresas(10, 2), empresas(11, 9));
    const vazia = TestBed.createComponent(ClienteDetailComponent).componentInstance;
    vazia.ngOnInit();
    expect(listagem).toHaveBeenCalledTimes(2);
    expect(vazia.relacionados().map((item) => item.id)).toEqual([10, 11, 12, 13, 14, 15]);
  });

  it('reuses the related companies the server rendered', () => {
    const listagem = spyOn(TestBed.inject(CatalogService), 'getClientesByLegacyPath').and.callThrough();
    const item = { id: 99, slug: 'do-servidor' } as unknown as ClienteListItem;
    TestBed.inject(TransferState).set(makeStateKey<ClienteListItem[]>('relacionados-1'), [item]);

    const component = TestBed.createComponent(ClienteDetailComponent).componentInstance;
    component.ngOnInit();

    expect(component.relacionados()).toEqual([item]);
    expect(listagem).not.toHaveBeenCalled();
  });
});
