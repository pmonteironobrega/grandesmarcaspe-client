import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

/** Share menu for the current page. Only networks that accept a shared URL. */
@Component({
  selector: 'app-share',
  standalone: true,
  templateUrl: './share.component.html',
  styleUrl: './share.component.scss',
})
export class ShareComponent {
  private readonly router = inject(Router);

  readonly aberto = signal(false);
  readonly redes = this.buildRedes();

  private buildRedes(): { name: string; url: string; icon: string }[] {
    const path = this.router.url.split(/[?#]/)[0];
    const url = encodeURIComponent(`${environment.siteUrl.replace(/\/$/, '')}${path}`);
    return [
      { name: 'Facebook', url: `https://www.facebook.com/sharer/sharer.php?u=${url}`, icon: 'facebook.svg' },
      { name: 'WhatsApp', url: `https://wa.me/?text=${url}`, icon: 'whatsapp.svg' },
      { name: 'Twitter', url: `https://twitter.com/intent/tweet?url=${url}`, icon: 'twitter.svg' },
    ];
  }
}
