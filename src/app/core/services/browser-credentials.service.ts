import { Injectable, InjectionToken, inject } from '@angular/core';

/** O que o navegador guarda: `id` é o login (o e-mail); `name` é só um rótulo. */
export interface PasswordCredentialData {
  id: string;
  password: string;
  name?: string;
}

/** Porta para o gerenciador de senhas do navegador. */
export type PasswordStore = (data: PasswordCredentialData) => Promise<unknown>;

// O lib.dom do TypeScript não declara o PasswordCredential: só o Chromium o implementa.
type PasswordCredentialConstructor = new (data: PasswordCredentialData) => Credential;

/**
 * Adapter da Credential Management API. É `null` quando não há suporte: no
 * Firefox e no Safari (que não têm `PasswordCredential`) e fora de contexto
 * seguro (http que não seja localhost). Nesses casos sobram as dicas de
 * `autocomplete` do formulário, que os gerenciadores de senha também leem.
 */
export const PASSWORD_STORE = new InjectionToken<PasswordStore | null>('PASSWORD_STORE', {
  providedIn: 'root',
  factory: () => {
    const PasswordCredential = (globalThis as { PasswordCredential?: PasswordCredentialConstructor })
      .PasswordCredential;
    const container = globalThis.navigator?.credentials;
    if (!PasswordCredential || !container?.store) {
      return null;
    }
    return (data) => container.store(new PasswordCredential(data));
  },
});

/**
 * Pede ao navegador para oferecer "Salvar senha?" depois de um login ou
 * cadastro que deu certo.
 *
 * Num SPA o formulário não é enviado de verdade (o `ngSubmit` cancela o envio
 * nativo e o login vai por fetch), então a heurística do navegador nem sempre
 * percebe que houve login. Este service avisa de forma explícita.
 *
 * O front não guarda a senha: ela vai direto para o gerenciador do navegador,
 * que pede confirmação ao usuário.
 */
@Injectable({ providedIn: 'root' })
export class BrowserCredentialsService {
  private readonly store = inject(PASSWORD_STORE);

  save(data: PasswordCredentialData): void {
    if (!this.store || !data.id || !data.password) {
      return;
    }
    try {
      // Recusar ("Nunca", "Agora não") não é erro: o login já deu certo.
      this.store(data).catch(() => undefined);
    } catch {
      // O construtor do navegador recusa dados inválidos; também não deve quebrar o login.
    }
  }
}
