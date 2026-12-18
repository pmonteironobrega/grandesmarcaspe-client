import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { buildContatoCorpo, buildContatoMailto, CONTATO_EMAIL } from '../../core/utils/contato-email';
import { SeoService } from '../../core/services/seo.service';
import { environment } from '../../../environments/environment';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';
import { CategoriasPopularesComponent } from '../../shared/components/categorias-populares/categorias-populares.component';

@Component({
  selector: 'app-anuncie-page',
  standalone: true,
  imports: [FormsModule, BreadcrumbComponent, CategoriasPopularesComponent],
  templateUrl: './anuncie-page.component.html',
  styleUrl: './anuncie-page.component.scss',
})
export class AnunciePageComponent {
  private readonly document = inject(DOCUMENT);

  readonly configPage = [
    {
      page: 'Anuncie',
      router: '/anuncie',
    },
  ];

  constructor() {
    inject(SeoService).apply({
      title: 'Anuncie seu negócio | GrandesMarcasPE',
      description:
        'Anuncie sua empresa no GrandesMarcasPE.com.br. Envie nome, categoria, endereço e telefones e apareça para quem procura produtos e serviços na sua cidade.',
      canonicalUrl: `${environment.siteUrl.replace(/\/$/, '')}/anuncie`,
    });
  }
  readonly contatoEmail = CONTATO_EMAIL;
  readonly dados = {
    nomeFantasia: '',
    categoria: '',
    email: '',
    fone: '',
    cep: '',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: '',
    links: '',
    informacoes: '',
  };
  /** Set after a valid submit. Also offered as a link, in case no mail app opened. */
  readonly mailto = signal('');

  enviar(form: NgForm): void {
    this.mailto.set('');
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const d = this.dados;
    const url = buildContatoMailto(
      `Solicitação de anúncio - ${d.nomeFantasia.trim()}`,
      buildContatoCorpo([
        { label: 'Nome fantasia', valor: d.nomeFantasia },
        { label: 'Categoria', valor: d.categoria },
        { label: 'E-mail', valor: d.email },
        { label: 'Telefones', valor: d.fone },
        { label: 'CEP', valor: d.cep },
        { label: 'Endereço', valor: d.endereco },
        { label: 'Bairro', valor: d.bairro },
        { label: 'Cidade', valor: d.cidade },
        { label: 'Estado', valor: d.estado },
        { label: 'Redes sociais e links', valor: d.links },
        { label: 'Informações do negócio', valor: d.informacoes },
      ]),
    );
    this.mailto.set(url);
    this.abrir(url);
  }

  /** Separate so tests do not leave the page. */
  abrir(url: string): void {
    this.document.location.href = url;
  }
}
