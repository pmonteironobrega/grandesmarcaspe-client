import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmpreendimentoCardComponent } from './empreendimento-card.component';
import { ClienteListItem } from '../../../core/models/cliente-list-item.model';

const mockCliente: ClienteListItem = {
  id: 1,
  slug: 'academia-teste',
  nome: 'Academia Teste',
  slogan: null,
  avaliacao: 0,
  categoria: { id: 1, nome: 'Academias', slug: 'academias' },
  plano: null,
  endereco: {
    id: 1,
    logradouro: 'Rua Teste',
    complemento: null,
    numero: '100',
    cep: '50000-000',
    latitude: null,
    longitude: null,
    uf: { id: 1, nome: 'Pernambuco', sigla: 'PE' },
    cidade: { id: 1, nome: 'Recife', slug: 'recife' },
    bairro: { id: 1, nome: 'Boa Viagem', slug: 'boa-viagem' },
  },
  imagemPrincipal: null,
};

describe('EmpreendimentoCardComponent', () => {
  let component: EmpreendimentoCardComponent;
  let fixture: ComponentFixture<EmpreendimentoCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpreendimentoCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpreendimentoCardComponent);
    component = fixture.componentInstance;
    component.cliente = mockCliente;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links the name to the detail page and the category to its listing', () => {
    const root = fixture.nativeElement as HTMLElement;
    const detailLinks = [...root.querySelectorAll('a.link-empreendimento')].map((link) =>
      link.getAttribute('href'),
    );

    expect(detailLinks.length).toBe(2);
    expect(detailLinks[0]).toContain('/r/academia-teste/');
    expect(root.querySelector('h2.empreendimento-nome')?.textContent).toContain('Academia Teste');

    const categoria = root.querySelector('a.badge');
    expect(categoria?.getAttribute('href')).toBe('/c/academias/recife/boa-viagem/pe');
    expect(categoria?.textContent).toContain('Academias');
    expect(categoria?.getAttribute('title')).toBe('Academias em Boa Viagem, Recife - PE');
  });

  it('uses an h3 when the card sits under a section heading', () => {
    component.headingLevel = 'h3';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h3.empreendimento-nome')?.textContent).toContain(
      'Academia Teste',
    );
    expect(fixture.nativeElement.querySelector('h2')).toBeNull();
  });
});
