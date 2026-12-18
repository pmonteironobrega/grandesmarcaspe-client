import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CONTATO_EMAIL } from '../../core/utils/contato-email';
import { SeoService } from '../../core/services/seo.service';
import { environment } from '../../../environments/environment';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-termos-privacidade',
  standalone: true,
  imports: [CommonModule, RouterLink, BreadcrumbComponent],
  templateUrl: './termos-privacidade.component.html',
  styleUrl: './termos-privacidade.component.scss',
})
export class TermosPrivacidadeComponent {
  readonly contatoEmail = CONTATO_EMAIL;
  readonly configPage = [
    {
      page: 'Política de Privacidade e Termo de Uso',
      router: '/termos-privacidade',
    },
  ];

  constructor() {
    inject(SeoService).apply({
      title: 'Política de Privacidade e Termo de Uso | GrandesMarcasPE',
      description:
        'Saiba como o GrandesMarcasPE.com.br usa cookies, exibe anúncios e trata seus dados, e como desativar a publicidade personalizada.',
      canonicalUrl: `${environment.siteUrl.replace(/\/$/, '')}/termos-privacidade`,
    });
  }
}
