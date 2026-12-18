import { afterNextRender, Component, computed, DestroyRef, inject, signal, TemplateRef, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BsModalService, BsModalRef, ModalOptions } from 'ngx-bootstrap/modal';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CollapseModule } from 'ngx-bootstrap/collapse';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { LISTA_ESTADOS } from '../../core/constants/estados';
import { LocationStateService } from '../../core/services/location-state.service';
import { GeographyService } from '../../core/services/geography.service';
import { AuthService } from '../../core/services/auth.service';
import { Uf } from '../../core/models/geography.model';
import { BuscaAvancadaComponent } from '../../shared/components/busca-avancada/busca-avancada.component';
import {
  buildListUrlFromFilters,
  parseListFiltersFromLegacyPath,
} from '../../core/utils/catalog-url';
import { buildBuscaUrl, parseBuscaParamsFromQuery } from '../../core/utils/busca-url';
import { resolveUserPhotoUrl } from '../../core/utils/user-photo';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    CollapseModule,
    ModalModule,
    BsDropdownModule,
    BuscaAvancadaComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private modalService = inject(BsModalService);
  private router = inject(Router);
  private location = inject(Location);
  private destroyRef = inject(DestroyRef);
  private geographyService = inject(GeographyService);
  readonly locationState = inject(LocationStateService);
  readonly auth = inject(AuthService);
  readonly profilePhotoUrl = computed(() =>
    resolveUserPhotoUrl(this.auth.currentUser()?.fotoCaminho ?? null),
  );

  @ViewChild(BuscaAvancadaComponent) buscaAvancada?: BuscaAvancadaComponent;

  /**
   * Starts open on `/c/`, as the server rendered it. Starting closed made the panel
   * collapse and reopen during hydration, which moved the whole page.
   */
  isOpen = this.hasActiveListFiltersFromRoute();
  modalRef?: BsModalRef;
  buscaMessage = '';
  termoBusca = signal('');
  ufs = signal<Uf[]>([]);

  constructor() {
    afterNextRender(() => {
      this.geographyService.getUfs().subscribe({
        next: (data) => this.ufs.set(data),
        error: () => {
          this.ufs.set(
            LISTA_ESTADOS.map((estado, index) => ({
              id: index + 1,
              nome: estado.Nome,
              sigla: estado.Sigla,
            })),
          );
        },
      });

      this.syncSearchFromRoute();
      this.syncAdvancedSearchPanel();
    });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.syncSearchFromRoute();
        this.syncAdvancedSearchPanel();
      });
  }

  openModal(template: TemplateRef<unknown>): void {
    const modalConfig: ModalOptions = {
      class: 'modal-sm modal-estados',
    };
    this.modalRef = this.modalService.show(template, modalConfig);
  }

  toggleMenu(): void {
    if (this.isOpen && (this.buscaAvancada?.hasAnyFilter() ?? false)) {
      return;
    }
    this.isOpen = !this.isOpen;
  }

  canSearch(): boolean {
    return (
      this.termoBusca().trim().length >= 2 ||
      (this.buscaAvancada?.hasAdvancedFilters() ?? false)
    );
  }

  canClearSearch(): boolean {
    return (
      this.termoBusca().trim().length > 0 ||
      (this.buscaAvancada?.hasAnyFilter() ?? false) ||
      this.isSearchRoute()
    );
  }

  /**
   * Busca avançada is independent from the text box: it browses the legacy listing
   * pages (`/c/{categoria}/[cidade/[bairro/]]{uf}`) and clears any typed text.
   */
  onBuscaFiltersChange(): void {
    this.buscaMessage = '';
    const filters = this.buscaAvancada?.getFilters();

    if (filters) {
      this.termoBusca.set('');
      this.isOpen = true;
      void this.router.navigateByUrl(buildListUrlFromFilters(filters));
      return;
    }

    if (this.isListRoute()) {
      this.isOpen = false;
      void this.router.navigateByUrl('/');
    }
  }

  limparBusca(): void {
    this.clearSearchState();
    this.isOpen = false;
    void this.router.navigateByUrl('/');
  }

  private clearSearchState(): void {
    this.termoBusca.set('');
    this.buscaMessage = '';
    this.buscaAvancada?.clearFilters();
  }

  /** `router.url` is still `/` until the first navigation ends. */
  private currentUrl(): string {
    return this.router.navigated ? this.router.url : this.location.path() || '/';
  }

  private isSearchRoute(): boolean {
    const path = this.currentUrl().split('?')[0];
    return path === '/busca' || path.startsWith('/c/');
  }

  private isListRoute(): boolean {
    return this.currentUrl().split('?')[0].startsWith('/c/');
  }

  /** Text search only uses the typed text; advanced filters are reset. */
  buscar(): void {
    const termo = this.termoBusca().trim();

    if (termo.length >= 2) {
      this.buscaMessage = '';
      this.buscaAvancada?.clearFilters();
      this.isOpen = false;
      void this.router.navigateByUrl(
        buildBuscaUrl({ q: termo, uf: this.locationState.uf().toLowerCase() }),
      );
      return;
    }

    if (this.buscaAvancada?.getFilters()) {
      this.onBuscaFiltersChange();
      return;
    }

    this.buscaMessage =
      'Digite ao menos 2 caracteres ou selecione uma categoria para buscar.';
  }

  private syncSearchFromRoute(): void {
    const urlTree = this.router.parseUrl(this.currentUrl());
    const path = urlTree.root.children['primary']?.segments.map((s) => s.path).join('/') ?? '';

    if (!path) {
      this.clearSearchState();
      return;
    }

    if (path.startsWith('c/')) {
      const filters = parseListFiltersFromLegacyPath(path);
      if (filters) {
        this.termoBusca.set('');
        this.buscaAvancada?.setFiltersFromRoute({
          categoria: filters.categoria,
          cidade: filters.cidade,
          bairro: filters.bairro,
        });
      }
      return;
    }

    if (path === 'busca') {
      const params = parseBuscaParamsFromQuery(urlTree.queryParams);
      if (params) {
        this.termoBusca.set(params.q);
        this.buscaAvancada?.clearFilters();
      }
    }
  }

  private syncAdvancedSearchPanel(): void {
    this.isOpen =
      (this.buscaAvancada?.hasAnyFilter() ?? false) || this.hasActiveListFiltersFromRoute();
  }

  private hasActiveListFiltersFromRoute(): boolean {
    const urlTree = this.router.parseUrl(this.currentUrl());
    const path = urlTree.root.children['primary']?.segments.map((s) => s.path).join('/') ?? '';

    return path.startsWith('c/') && parseListFiltersFromLegacyPath(path) !== null;
  }
}
