import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { buildContatoCorpo, buildContatoMailto, CONTATO_EMAIL } from '../../core/utils/contato-email';
import { SeoService } from '../../core/services/seo.service';
import { environment } from '../../../environments/environment';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';
import { AnuncieBannerComponent } from '../../shared/components/anuncie-banner/anuncie-banner.component';
import { CategoriasPopularesComponent } from '../../shared/components/categorias-populares/categorias-populares.component';

@Component({
  selector: 'app-fale-conosco',
  standalone: true,
  imports: [FormsModule, BreadcrumbComponent, AnuncieBannerComponent, CategoriasPopularesComponent],
  templateUrl: './fale-conosco.component.html',
  styleUrl: './fale-conosco.component.scss',
})
export class FaleConoscoPageComponent {
  private readonly document = inject(DOCUMENT);

  readonly configPage = [
    {
      page: 'Fale Conosco',
      router: '/fale-conosco',
    },
  ];

  constructor() {
    inject(SeoService).apply({
      title: 'Fale Conosco | GrandesMarcasPE',
      description:
        'Fale com o GrandesMarcasPE.com.br: tire dúvidas, envie sugestões ou peça a correção ou a remoção dos dados de uma empresa.',
      canonicalUrl: `${environment.siteUrl.replace(/\/$/, '')}/fale-conosco`,
    });
  }
  readonly contatoEmail = CONTATO_EMAIL;
  readonly assuntos = [
    'Dúvida ou sugestão',
    'Correção de dados de uma empresa',
    'Remoção de uma empresa',
    'Privacidade e dados pessoais',
  ];
  readonly dados = { nome: '', fone: '', email: '', assunto: this.assuntos[0], mensagem: '' };
  /** Set after a valid submit. Also offered as a link, in case no mail app opened. */
  readonly mailto = signal('');

  enviar(form: NgForm): void {
    this.mailto.set('');
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const { nome, fone, email, assunto, mensagem } = this.dados;
    const url = buildContatoMailto(
      `${assunto} - Fale Conosco`,
      buildContatoCorpo([
        { label: 'Nome', valor: nome },
        { label: 'Telefone', valor: fone },
        { label: 'E-mail', valor: email },
        { label: 'Mensagem', valor: mensagem },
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
