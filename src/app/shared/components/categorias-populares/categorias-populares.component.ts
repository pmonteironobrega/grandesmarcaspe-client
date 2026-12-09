import { afterNextRender, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CatalogService } from '../../../core/services/catalog.service';
import { LocationStateService } from '../../../core/services/location-state.service';
import { Categoria } from '../../../core/models/categoria.model';
import { catalogUfFromUrl } from '../../../core/utils/catalog-url';
import { capitalizeWords } from '../../../core/utils/format-text';

@Component({
  selector: 'app-categorias-populares',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './categorias-populares.component.html',
  styleUrl: './categorias-populares.component.scss',
})
export class CategoriasPopularesComponent {
  private catalogService = inject(CatalogService);
  private locationState = inject(LocationStateService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  private readonly path = signal(this.router.url);
  /** Stays false through SSR and hydration, so a stored UF cannot diverge from the server HTML. */
  private readonly followStoredUf = signal(false);

  categorias = signal<Categoria[]>([]);
  readonly ufSlug = computed(() => {
    const fromUrl = catalogUfFromUrl(this.path());
    if (fromUrl) {
      return fromUrl;
    }
    if (this.followStoredUf()) {
      return this.locationState.uf().toLowerCase();
    }
    return 'pe';
  });
  readonly formatCategoriaNome = capitalizeWords;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.path.set(this.router.url));

    afterNextRender(() => this.followStoredUf.set(true));

    effect((onCleanup) => {
      const uf = this.ufSlug();
      const sub = this.catalogService.getCategoriasPopulares(uf).subscribe({
        next: (data) => this.categorias.set(data),
        error: () => this.categorias.set([]),
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
