import { Provider, EnvironmentProviders } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { provideDemoApis } from '../services/mock/provide-demo-apis';
import { provideBrazilianLocale } from '../i18n/provide-brazilian-locale';

/** O mínimo que um componente routed do app precisa para subir no TestBed. */
export function appTestProviders(): (Provider | EnvironmentProviders)[] {
  return [
    ...provideBrazilianLocale(),
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([], withComponentInputBinding()),
    provideNoopAnimations(),
    provideToastr(),
    provideDemoApis(),
  ];
}
