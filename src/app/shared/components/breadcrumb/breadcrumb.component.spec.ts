import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreadcrumbComponent } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the trail as a navigation list', () => {
    component.config = [{ page: 'Academias', router: '/c/academias/pe' }];
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav[aria-label="Trilha"]');
    const items = nav?.querySelectorAll('ol.breadcrumb-trail > li');
    expect(items?.length).toBe(2);
    expect(items?.[0].textContent).toContain('Início');
    expect(items?.[1].textContent).toContain('Academias');
  });

  it('should apply sticky class when sticky is true', () => {
    component.sticky = true;
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('.section-breadcrumb');
    expect(section.classList.contains('section-breadcrumb--sticky')).toBeTrue();
  });
});
