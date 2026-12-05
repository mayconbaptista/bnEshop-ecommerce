import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID, Provider } from '@angular/core';

/**
 * Formatos brasileiros para os pipes `currency`, `date`, `number` e `percent`.
 * Sem isso o Angular usa `en-US`, e `currency:'BRL'` mostra `R$1,234.56`.
 *
 * Fica numa função, e não direto no app.config, para os specs usarem o mesmo
 * locale da produção (ver `appTestProviders`). O pt-BR separa `R$` do número
 * com um espaço não separável (U+00A0): um spec que compare o texto exato
 * precisa dele.
 */
export function provideBrazilianLocale(): Provider[] {
  registerLocaleData(localePt, 'pt-BR');
  return [{ provide: LOCALE_ID, useValue: 'pt-BR' }];
}
