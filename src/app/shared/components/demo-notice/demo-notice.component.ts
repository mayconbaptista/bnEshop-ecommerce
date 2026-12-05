import { Component } from '@angular/core';

/**
 * Aviso das telas que ainda não têm API no backend. Numa vitrine para
 * recrutadores, quem olha precisa saber o que é integração real e o que é
 * simulação.
 */
@Component({
  selector: 'app-demo-notice',
  template: `
    <p class="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <svg class="mt-0.5 size-4 shrink-0" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v5" /><path d="M12 16.5v.5" /></svg>
      <span><strong class="font-medium">Dados de demonstração.</strong> <ng-content /></span>
    </p>
  `,
})
export class DemoNoticeComponent {}
