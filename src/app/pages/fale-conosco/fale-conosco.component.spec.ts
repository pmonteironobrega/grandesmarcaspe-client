import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FaleConoscoPageComponent } from './fale-conosco.component';

describe('FaleConoscoPageComponent', () => {
  let fixture: ComponentFixture<FaleConoscoPageComponent>;
  let abrir: jasmine.Spy;

  const submit = async (): Promise<void> => {
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaleConoscoPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(FaleConoscoPageComponent);
    abrir = spyOn(fixture.componentInstance, 'abrir');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('shows the errors and sends nothing while required fields are empty', async () => {
    await submit();

    expect(abrir).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('[role="alert"]').length).toBeGreaterThan(0);
  });

  it('opens the e-mail with the typed data', async () => {
    const values: Record<string, string> = { nome: 'Ana', email: 'ana@example.com', mensagem: 'Olá' };
    for (const [id, value] of Object.entries(values)) {
      const field = fixture.nativeElement.querySelector(`#${id}`);
      field.value = value;
      field.dispatchEvent(new Event('input'));
    }
    await submit();

    expect(abrir).toHaveBeenCalledTimes(1);
    const params = new URLSearchParams(abrir.calls.mostRecent().args[0].split('?')[1]);
    expect(params.get('subject')).toBe('Dúvida ou sugestão - Fale Conosco');
    for (const value of Object.values(values)) {
      expect(params.get('body')).toContain(value);
    }
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
  });
});
