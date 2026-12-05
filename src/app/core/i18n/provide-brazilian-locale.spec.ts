import { CurrencyPipe, DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import { provideBrazilianLocale } from './provide-brazilian-locale';

describe('provideBrazilianLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideBrazilianLocale(), CurrencyPipe, DatePipe],
    });
  });

  it('formata BRL no padrão brasileiro (e não R$1,234.56)', () => {
    const currency = TestBed.inject(CurrencyPipe);
    // U+00A0: o pt-BR separa o símbolo do número com espaço não separável.
    expect(currency.transform(1234.56, 'BRL')).toBe('R$ 1.234,56');
  });

  it('mantém o formato de data usado em Meus pedidos', () => {
    const date = TestBed.inject(DatePipe);
    expect(date.transform(new Date(2026, 11, 5), 'dd/MM/yyyy')).toBe('05/12/2026');
  });
});
