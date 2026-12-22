import { CommonModule, isPlatformServer } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  makeStateKey,
  PLATFORM_ID,
  signal,
  TransferState,
} from '@angular/core';

import { CatalogService } from '../../core/services/catalog.service';
import { LocationStateService } from '../../core/services/location-state.service';
import { RouteTransitionService } from '../../core/services/route-transition.service';
import { SeoService } from '../../core/services/seo.service';
import { buildHomeSeo, HOME_DESCRIPTION, HOME_H1 } from '../../core/utils/home-seo';
import { environment } from '../../../environments/environment';

import { ClienteListItem } from '../../core/models/cliente-list-item.model';

import { EmpreendimentoCardComponent } from '../../shared/components/empreendimento-card/empreendimento-card.component';

import { CategoriasPopularesComponent } from '../../shared/components/categorias-populares/categorias-populares.component';

import { AnuncieBannerComponent } from '../../shared/components/anuncie-banner/anuncie-banner.component';
import { AdSlotComponent } from '../../shared/components/ad-slot/ad-slot.component';
import { ADSENSE_SLOTS } from '../../core/constants/adsense';

const HOME_DESTAQUES_KEY = makeStateKey<ClienteListItem[]>('home-destaques');

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    EmpreendimentoCardComponent,
    CategoriasPopularesComponent,
    AnuncieBannerComponent,
    AdSlotComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private catalogService = inject(CatalogService);
  private locationState = inject(LocationStateService);
  private routeTransition = inject(RouteTransitionService);
  private transferState = inject(TransferState);
  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));

  readonly adSlots = ADSENSE_SLOTS;
  readonly homeHeading = HOME_H1;
  readonly homeIntro = HOME_DESCRIPTION;

  /** Stays false through SSR and hydration, so a stored UF cannot diverge from the server HTML. */
  private readonly followStoredUf = signal(false);
  private loadedUf: string | null = null;

  readonly ufSlug = computed(() =>
    this.followStoredUf() ? this.locationState.uf().toLowerCase() : 'pe',
  );

  clientes = signal<ClienteListItem[] | null>(null);
  loading = signal(true);

  constructor() {
    inject(SeoService).apply(buildHomeSeo(environment.siteUrl));

    const transferred = this.transferState.get(HOME_DESTAQUES_KEY, null);
    if (transferred) {
      this.transferState.remove(HOME_DESTAQUES_KEY);
      this.clientes.set(transferred);
      this.loading.set(false);
      this.loadedUf = 'pe';
    }

    afterNextRender(() => this.followStoredUf.set(true));

    effect((onCleanup) => {
      const uf = this.ufSlug();
      if (this.loadedUf === uf && this.clientes()) {
        this.routeTransition.releaseContent();
        return;
      }

      this.loading.set(true);

      const sub = this.catalogService.getDestaques(uf).subscribe({
        next: (data) => {
          if (this.isServer) {
            this.transferState.set(HOME_DESTAQUES_KEY, data);
          }
          this.loadedUf = uf;
          this.clientes.set(data);
          this.loading.set(false);
          this.routeTransition.releaseContent();
        },
        error: () => {
          this.loading.set(false);
          this.routeTransition.releaseContent();
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
