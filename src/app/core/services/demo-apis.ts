import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AddressDraft, CustomerAddress } from '../models/address';
import { Order, OrderDraft, PixCharge, ShippingOption } from '../models/order';
import { UserProfile } from '../models/user-profile';

/*
 * Portas para o que AINDA NÃO TEM API no backend. Os componentes dependem só
 * destas classes abstratas; hoje quem responde são as implementações de
 * `mock/` (localStorage + latência simulada), ligadas em `provideDemoApis()`.
 *
 * Quando o endpoint existir, cria-se a implementação HTTP e troca-se uma linha
 * no provider. Nenhum componente muda (Dependency Inversion / Ports & Adapters).
 *
 * Classe abstrata, e não interface, porque interface some no JavaScript e não
 * serve de token de injeção.
 */

/** Erro de "o backend ainda não oferece isso": a tela mostra um aviso, não um erro genérico. */
export class FeatureUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FeatureUnavailableError';
  }
}

/** Falta: CRUD de endereços no Auth (ou num serviço de Customer). */
export abstract class AddressService {
  abstract list(): Observable<CustomerAddress[]>;
  abstract add(draft: AddressDraft, makeDefault: boolean): Observable<CustomerAddress>;
  abstract update(id: string, draft: AddressDraft): Observable<CustomerAddress>;
  abstract remove(id: string): Observable<void>;
  abstract setDefault(id: string): Observable<void>;
}

/** Falta: `GET /api/Order/list` de verdade (hoje devolve `{ message: "List" }`). */
export abstract class OrderService {
  abstract list(): Observable<Order[]>;
  abstract get(id: string): Observable<Order | undefined>;
  /**
   * Registra o pedido criado pelo `POST /api/Cart/checkout`. Aquele endpoint
   * devolve 204 sem id, então o número do pedido nasce aqui. Débito no ADR.
   */
  abstract register(draft: OrderDraft): Observable<Order>;
}

/** Falta: cotação de frete. O preço é regra do backend; o front só exibe. */
export abstract class ShippingService {
  abstract quote(zipCode: string): Observable<ShippingOption[]>;
}

/** Falta: cobrança Pix no Order (o WebhookController já existe para o retorno do PSP). */
export abstract class PixService {
  abstract createCharge(order: Order): Observable<PixCharge>;
  /**
   * Só na demonstração: faz o papel do webhook do PSP confirmando o pagamento.
   * Na versão real, a tela consulta o status do pedido no Order.
   */
  abstract confirmDemoPayment(orderId: string): Observable<void>;
}

/** Falta: `GET/PUT /api/Auth/me`, upload de foto, troca de senha e exclusão de conta. */
export abstract class AccountService {
  /** URL da foto de perfil, ou null. Signal porque a navbar e a conta exibem a mesma foto. */
  abstract readonly photoUrl: Signal<string | null>;
  abstract getProfile(): Observable<UserProfile>;
  abstract updateProfile(profile: UserProfile): Observable<UserProfile>;
  abstract setPhoto(file: File): Observable<void>;
  abstract removePhoto(): void;
  abstract changePassword(currentPassword: string, newPassword: string): Observable<void>;
  abstract deleteAccount(): Observable<void>;
}
