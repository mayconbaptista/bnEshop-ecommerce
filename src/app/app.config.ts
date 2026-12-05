import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptorInterceptor } from './core/interceptors/auth-interceptor.interceptor';
import { apiAvailabilityInterceptor } from './core/interceptors/api-availability.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations'
import { provideToastr } from 'ngx-toastr';
import { provideDemoApis } from './core/services/mock/provide-demo-apis';
import { provideBrazilianLocale } from './core/i18n/provide-brazilian-locale';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    ...provideBrazilianLocale(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([apiAvailabilityInterceptor, authInterceptorInterceptor])),
    provideAnimations(),
    // Endereços, pedidos, frete, Pix e perfil ainda não têm API: ver demo-apis.ts.
    provideDemoApis(),
    provideToastr({ 
      timeOut: 4000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
      closeButton: true
    }),
  ],
};
