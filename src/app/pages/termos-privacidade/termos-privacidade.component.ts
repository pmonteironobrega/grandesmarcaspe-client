import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CONTATO_EMAIL } from '../../core/utils/contato-email';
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
}
