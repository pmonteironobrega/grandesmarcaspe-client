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

/**
 * AdSense unit. A fixed unit keeps its size in the first HTML. A responsive
 * unit uses the display snippet (`data-ad-format="auto"`) and does not reserve
 * a height, because AdSense chooses the size. A format unit (horizontal or
 * rectangle) is a fixed box, centered, with `data-full-width-responsive="false"`.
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
          [style.min-height.px]="reservedHeight()"
          style="display: flex; justify-content: center; align-items: center; margin: 16px 0"
        >
          <ins
            class="adsbygoogle"
            style="display: block; width: 100%"
            [style.max-width.px]="maxWidth()"
            [style.height.px]="height()"
            [attr.data-ad-client]="adClient"
            [attr.data-ad-slot]="slot()"
            [attr.data-ad-format]="adFormat"
            data-full-width-responsive="false"
          ></ins>
        </div>
      } @else {
        <div class="ad-slot text-center my-3" [style.min-height.px]="reservedHeight()">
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
    if (!this.enabled() || (this.responsive() && !this.format())) {
      return null;
    }
    if (this.format()) {
      return this.minHeight() ?? this.height() ?? null;
    }
    return this.height() ?? null;
  });

  constructor() {
    afterNextRender(() => {
      if (this.googleTags.adsEnabled && this.enabled()) {
        this.googleTags.scheduleAd();
      }
    });
  }
}
