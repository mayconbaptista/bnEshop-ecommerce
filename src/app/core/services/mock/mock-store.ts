import { Injectable, inject } from '@angular/core';
import { AuthSessionService } from '../auth-session.service';

/** Latência simulada: sem ela, os estados de "carregando" nunca aparecem. */
export const MOCK_LATENCY_MS = 350;

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

/**
 * "Banco" das implementações de demonstração: JSON no localStorage, separado
 * por usuário (o id vem do JWT). Assim duas contas no mesmo navegador não
 * veem os pedidos uma da outra.
 */
@Injectable({ providedIn: 'root' })
export class MockStore {
  private readonly session = inject(AuthSessionService);

  read<T>(name: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(this.key(name));
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  /** Devolve false se o navegador recusou (cota cheia ou storage bloqueado). */
  write<T>(name: string, value: T): boolean {
    try {
      localStorage.setItem(this.key(name), JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(name: string): void {
    try {
      localStorage.removeItem(this.key(name));
    } catch {
      /* nada a fazer */
    }
  }

  private key(name: string): string {
    return `bneshop.demo.${this.session.user()?.id || 'anon'}.${name}`;
  }
}
