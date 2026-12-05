import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of } from 'rxjs';
import { Order, OrderDraft, OrderStatus } from '../../models/order';
import { OrderService } from '../demo-apis';
import { MOCK_LATENCY_MS, MockStore, newId } from './mock-store';

const KEY = 'orders';

/**
 * Pedidos de demonstração. Começa vazio: só aparece o que a pessoa comprou
 * neste navegador, pelo checkout. Nada de pedido inventado.
 */
@Injectable()
export class MockOrderService extends OrderService {
  private readonly store = inject(MockStore);

  list(): Observable<Order[]> {
    return defer(() =>
      of([...this.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
    ).pipe(delay(MOCK_LATENCY_MS));
  }

  get(id: string): Observable<Order | undefined> {
    return defer(() => of(this.all().find((o) => o.id === id))).pipe(delay(MOCK_LATENCY_MS));
  }

  register(draft: OrderDraft): Observable<Order> {
    return defer(() => {
      const id = newId();
      const order: Order = {
        ...draft,
        id,
        number: id.replace(/-/g, '').slice(0, 8).toUpperCase(),
        createdAt: new Date().toISOString(),
        status: 'awaiting_payment',
      };
      this.save([...this.all(), order]);
      return of(order);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  /** Usado pelo MockPixService, no papel do webhook de pagamento. */
  setStatus(id: string, status: OrderStatus): void {
    this.save(this.all().map((o) => (o.id === id ? { ...o, status } : o)));
  }

  private all(): Order[] {
    return this.store.read<Order[]>(KEY, []);
  }

  private save(orders: Order[]): void {
    this.store.write(KEY, orders);
  }
}
