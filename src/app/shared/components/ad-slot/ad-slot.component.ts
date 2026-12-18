import { PlatformLocation } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { GoogleTagsService, isProductionHost } from '../../../core/services/google-tags.service';
import { environment } from '../../../../environments/environment';

/** Height AdSense uses for a responsive unit on wide screens. */
const RESPONSIVE_RESERVED_HEIGHT = 280;

/**
 * AdSense unit. Every unit reserves its space in the first HTML, so the ad does not
 * push the page when it arrives. On phones AdSense turns responsive units, and the fixed
 * ones too (320x100, 468x60, 300x600), into a full-width square: that is what is reserved.
 * A format unit (horizontal or rectangle) is a fixed box, centered, with
 * `data-full-width-responsive="false"`.
 *
 * The space is held by `::before`, not by `min-height`: AdSense writes
 * `min-height: 0 !important; height: auto !important` inline on the ancestors of the ad.
 * Every unit loads with the page, after paint and outside Angular.
 */
@Component({
  selector: 'app-ad-slot',
  standalone: true,
  template: `
    @if (enabled()) {
      @if (format(); as adFormat) {
        <div
          class="ad-slot"
          [style.--ad-reserve]="reservedHeight() + 'px'"
          style="margin: 16px 0"
        >
          <ins
            class="adsbygoogle"
            style="display: block; width: 100%; margin: 0 auto"
            [style.max-width.px]="maxWidth()"
            [style.height.px]="height()"
            [attr.data-ad-client]="adClient"
            [attr.data-ad-slot]="slot()"
            [attr.data-ad-format]="adFormat"
            data-full-width-responsive="false"
          ></ins>
        </div>
      } @else {
        <div
          class="ad-slot ad-slot--expands text-center my-3"
          [style.--ad-reserve]="reservedHeight() + 'px'"
        >
          @if (responsive()) {
            <ins
              class="adsbygoogle"
              [style.display]="'block'"
              [attr.data-ad-client]="adClient"
              [attr.data-ad-slot]="slot()"
              data-ad-format="auto"
              data-full-width-responsive="true"
            ></ins>
          } @else {
            <ins
              class="adsbygoogle"
              [style.display]="'inline-block'"
              [style.width.px]="width()"
              [style.height.px]="height()"
              [style.max-width]="'100%'"
              [attr.data-ad-client]="adClient"
              [attr.data-ad-slot]="slot()"
            ></ins>
          }
        </div>
      }
    }
  `,
  styles: `
    .ad-slot {
      display: flow-root;
    }

    .ad-slot::before {
      content: '';
      float: left;
      width: 0;
      height: var(--ad-reserve, 0);
    }

    /* AdSense goes full width below 488px in portrait. */
    @media (max-width: 487.98px) and (orientation: portrait) {
      .ad-slot--expands::before {
        height: 100vw;
      }
    }
  `,
})
export class AdSlotComponent {
  private readonly googleTags = inject(GoogleTagsService);
  private readonly location = inject(PlatformLocation);

  readonly slot = input.required<string>();
  readonly width = input<number>();
  readonly height = input<number>();
  /** Responsive display unit. Omit width and height. */
  readonly responsive = input(false);
  /** Fixed horizontal or rectangle unit. Uses height and optional minHeight. */
  readonly format = input<'horizontal' | 'rectangle' | null>(null);
  readonly minHeight = input<number | null>(null);
  readonly maxWidth = input(336);

  readonly adClient = environment.adsenseClient;

  readonly enabled = computed(() => {
    if (!environment.adsenseClient || !isProductionHost(this.location.hostname)) {
      return false;
    }
    if (this.format()) {
      return !!this.height();
    }
    if (this.responsive()) {
      return true;
    }
    return !!this.width() && !!this.height();
  });

  /** Present in the server HTML on the production host, before the ad script runs. */
  readonly reservedHeight = computed(() => {
    if (this.format()) {
      return this.minHeight() ?? this.height() ?? 0;
    }
    return this.responsive() ? RESPONSIVE_RESERVED_HEIGHT : (this.height() ?? 0);
  });

  constructor() {
    afterNextRender(() => {
      if (this.googleTags.adsEnabled && this.enabled()) {
        this.googleTags.scheduleAd();
      }
    });
  }
}
