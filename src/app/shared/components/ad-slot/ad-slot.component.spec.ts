import { PlatformLocation } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ADSENSE_SLOTS } from '../../../core/constants/adsense';
import { GoogleTagsService } from '../../../core/services/google-tags.service';
import { environment } from '../../../../environments/environment';
import { AdSlotComponent } from './ad-slot.component';

describe('AdSlotComponent', () => {
  const previousClient = environment.adsenseClient;
  const previousSite = environment.siteUrl;

  afterEach(() => {
    environment.adsenseClient = previousClient;
    environment.siteUrl = previousSite;
  });

  function setup(slot: string, hostname: string): ComponentFixture<AdSlotComponent> {
    TestBed.configureTestingModule({
      imports: [AdSlotComponent],
      providers: [{ provide: PlatformLocation, useValue: { hostname } }],
    });
    const fixture = TestBed.createComponent(AdSlotComponent);
    fixture.componentRef.setInput('slot', slot);
    fixture.componentRef.setInput('width', 320);
    fixture.componentRef.setInput('height', 100);
    fixture.detectChanges();
    return fixture;
  }

  it('should reserve the fixed unit height on the production host without an automatic ad', () => {
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';

    const fixture = setup(ADSENSE_SLOTS.categorias, 'www.grandesmarcaspe.com.br');
    const box = fixture.nativeElement.querySelector('.ad-slot') as HTMLElement | null;

    const ins = fixture.nativeElement.querySelector('ins.adsbygoogle') as HTMLElement | null;

    expect(box).not.toBeNull();
    expect(box?.style.getPropertyValue('--ad-reserve')).toBe('100px');
    expect(ins).not.toBeNull();
    expect(ins?.style.width).toBe('320px');
    expect(ins?.style.height).toBe('100px');
    expect(ins?.getAttribute('data-ad-format')).toBeNull();
    expect(box?.classList).toContain('ad-slot--expands');
  });

  it('should render a responsive unit below the map with its space reserved', () => {
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';

    TestBed.configureTestingModule({
      imports: [AdSlotComponent],
      providers: [{ provide: PlatformLocation, useValue: { hostname: 'www.grandesmarcaspe.com.br' } }],
    });
    const fixture = TestBed.createComponent(AdSlotComponent);
    fixture.componentRef.setInput('slot', ADSENSE_SLOTS.detalhesMapa);
    fixture.componentRef.setInput('responsive', true);
    fixture.detectChanges();

    const box = fixture.nativeElement.querySelector('.ad-slot') as HTMLElement | null;
    const ins = fixture.nativeElement.querySelector('ins.adsbygoogle') as HTMLElement | null;

    expect(box).not.toBeNull();
    expect(box?.style.getPropertyValue('--ad-reserve')).toBe('280px');
    expect(box?.classList).toContain('ad-slot--expands');
    expect(ins?.getAttribute('data-ad-slot')).toBe(ADSENSE_SLOTS.detalhesMapa);
    expect(ins?.getAttribute('data-ad-format')).toBe('auto');
    expect(ins?.getAttribute('data-full-width-responsive')).toBe('true');
  });

  it('should keep the space when AdSense clears the height of the ancestors', () => {
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';

    const fixture = setup(ADSENSE_SLOTS.categorias, 'www.grandesmarcaspe.com.br');
    document.body.appendChild(fixture.nativeElement);
    const box = fixture.nativeElement.querySelector('.ad-slot') as HTMLElement;
    const ins = fixture.nativeElement.querySelector('ins.adsbygoogle') as HTMLElement;
    ins.style.setProperty('height', '0px', 'important');
    box.style.setProperty('min-height', '0px', 'important');
    box.style.setProperty('height', 'auto', 'important');

    expect(box.offsetHeight).toBeGreaterThanOrEqual(100);
    fixture.nativeElement.remove();
  });

  it('should schedule the unit right after render, without waiting for the viewport', async () => {
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';
    const scheduleAd = jasmine.createSpy('scheduleAd');

    TestBed.configureTestingModule({
      imports: [AdSlotComponent],
      providers: [
        { provide: PlatformLocation, useValue: { hostname: 'www.grandesmarcaspe.com.br' } },
        { provide: GoogleTagsService, useValue: { adsEnabled: true, scheduleAd } },
      ],
    });
    const fixture = TestBed.createComponent(AdSlotComponent);
    fixture.componentRef.setInput('slot', ADSENSE_SLOTS.categorias);
    fixture.componentRef.setInput('width', 320);
    fixture.componentRef.setInput('height', 100);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(scheduleAd).toHaveBeenCalledTimes(1);
  });

  it('should render a horizontal category unit with a reserved min-height', () => {
    environment.adsenseClient = 'ca-pub-test';
    environment.siteUrl = 'https://www.grandesmarcaspe.com.br';

    TestBed.configureTestingModule({
      imports: [AdSlotComponent],
      providers: [{ provide: PlatformLocation, useValue: { hostname: 'www.grandesmarcaspe.com.br' } }],
    });
    const fixture = TestBed.createComponent(AdSlotComponent);
    fixture.componentRef.setInput('slot', ADSENSE_SLOTS.categorias01);
    fixture.componentRef.setInput('format', 'horizontal');
    fixture.componentRef.setInput('height', 280);
    fixture.componentRef.setInput('minHeight', 100);
    fixture.detectChanges();

    const box = fixture.nativeElement.querySelector('.ad-slot') as HTMLElement | null;
    const ins = fixture.nativeElement.querySelector('ins.adsbygoogle') as HTMLElement | null;

    expect(box?.style.getPropertyValue('--ad-reserve')).toBe('100px');
    expect(box?.classList).not.toContain('ad-slot--expands');
    expect(ins?.style.display).toBe('block');
    expect(ins?.style.width).toBe('100%');
    expect(ins?.style.maxWidth).toBe('336px');
    expect(ins?.style.height).toBe('280px');
    expect(ins?.getAttribute('data-ad-slot')).toBe(ADSENSE_SLOTS.categorias01);
    expect(ins?.getAttribute('data-ad-format')).toBe('horizontal');
    expect(ins?.getAttribute('data-full-width-responsive')).toBe('false');
  });

  it('should leave the layout untouched when ads are disabled', () => {
    environment.adsenseClient = '';
    environment.siteUrl = 'http://localhost:4200';

    const fixture = setup(ADSENSE_SLOTS.categorias, 'localhost');

    expect(fixture.nativeElement.querySelector('.ad-slot')).toBeNull();
  });
});
