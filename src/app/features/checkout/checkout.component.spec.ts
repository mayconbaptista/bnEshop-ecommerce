import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { CheckoutComponent } from './checkout.component';
import { appTestProviders } from '../../core/testing/test-providers';
import { MOCK_LATENCY_MS } from '../../core/services/mock/mock-store';

describe('CheckoutComponent', () => {
  let fixture: ComponentFixture<CheckoutComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutComponent);
    http = TestBed.inject(HttpTestingController);
  });

  it('carrinho vazio mostra o estado vazio em vez das etapas', fakeAsync(() => {
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/api/Cart/itens')).flush([]);
    tick(MOCK_LATENCY_MS);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Seu carrinho está vazio');
  }));

  it('erro ao carregar o carrinho mostra "Tentar novamente"', fakeAsync(() => {
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/api/Cart/itens')).flush(null, { status: 500, statusText: 'Erro' });
    tick(MOCK_LATENCY_MS);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Tentar novamente');
  }));
});
