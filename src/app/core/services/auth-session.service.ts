import { Injectable, computed, signal } from '@angular/core';
import { SessionUser } from '../models/session-user';

const TOKEN_KEY = 'accessToken';

/**
 * O .NET grava as claims com os nomes curtos do JwtSecurityTokenHandler
 * (`nameid`, `unique_name`, `email`). Os URIs longos ficam como alternativa,
 * caso o Auth troque para o JsonWebTokenHandler, que não faz esse mapeamento.
 */
const CLAIMS = {
  id: ['nameid', 'sub', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
  name: ['unique_name', 'name', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
  email: ['email', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
} as const;

type JwtPayload = Record<string, unknown>;

/**
 * Fonte única da sessão no front: guarda o token, expõe o usuário como signal
 * e decide se ainda vale. Antes, cada parte lia o localStorage por conta
 * própria (guard, interceptor, login), e o guard nem chegava a usar o valor.
 *
 * "Lembrar-me" decide o storage: localStorage sobrevive ao fechar o navegador;
 * sessionStorage morre com a aba.
 */
@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  private readonly token = signal<string | null>(this.readStoredToken());

  /** Usuário do token atual, ou null. Não olha a expiração: veja `isAuthenticated()`. */
  readonly user = computed<SessionUser | null>(() => {
    const token = this.token();
    return token ? this.decodeUser(token) : null;
  });

  /** Método, e não computed: a expiração depende do relógio, que não é um signal. */
  isAuthenticated(): boolean {
    const user = this.user();
    return user !== null && user.expiresAt > Date.now();
  }

  accessToken(): string | null {
    return this.isAuthenticated() ? this.token() : null;
  }

  start(accessToken: string, remember: boolean): void {
    this.clearStorage();
    this.safeStorage(remember ? 'local' : 'session')?.setItem(TOKEN_KEY, accessToken);
    this.token.set(accessToken);
  }

  end(): void {
    this.clearStorage();
    this.token.set(null);
  }

  private readStoredToken(): string | null {
    return (
      this.safeStorage('local')?.getItem(TOKEN_KEY) ??
      this.safeStorage('session')?.getItem(TOKEN_KEY) ??
      null
    );
  }

  private clearStorage(): void {
    this.safeStorage('local')?.removeItem(TOKEN_KEY);
    this.safeStorage('session')?.removeItem(TOKEN_KEY);
  }

  /** O storage pode lançar exceção (aba anônima, cookies bloqueados). */
  private safeStorage(kind: 'local' | 'session'): Storage | null {
    try {
      return kind === 'local' ? localStorage : sessionStorage;
    } catch {
      return null;
    }
  }

  private decodeUser(token: string): SessionUser | null {
    const payload = this.decodePayload(token);
    if (!payload) {
      return null;
    }

    const email = this.claim(payload, CLAIMS.email) ?? this.claim(payload, CLAIMS.name) ?? '';
    const id = this.claim(payload, CLAIMS.id) ?? '';
    const exp = typeof payload['exp'] === 'number' ? payload['exp'] : 0;
    const displayName = email.split('@')[0] || 'cliente';

    return {
      id,
      email,
      displayName,
      initials: displayName.slice(0, 2).toUpperCase(),
      expiresAt: exp * 1000,
    };
  }

  private claim(payload: JwtPayload, names: readonly string[]): string | undefined {
    for (const name of names) {
      const value = payload[name];
      if (typeof value === 'string' && value) {
        return value;
      }
    }
    return undefined;
  }

  /** Só decodifica: quem valida a assinatura é o backend, a cada requisição. */
  private decodePayload(token: string): JwtPayload | null {
    const part = token.split('.')[1];
    if (!part) {
      return null;
    }

    try {
      const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload;
    } catch {
      return null;
    }
  }
}
