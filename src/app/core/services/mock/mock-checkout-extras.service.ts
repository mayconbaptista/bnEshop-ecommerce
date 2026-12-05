import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of } from 'rxjs';
import { Order, PixCharge, ShippingOption } from '../../models/order';
import { OrderService, PixService, ShippingService } from '../demo-apis';
import { MockOrderService } from './mock-order.service';
import { MOCK_LATENCY_MS } from './mock-store';

const PIX_TTL_MS = 30 * 60 * 1000;

/**
 * Cotação de demonstração. Os valores ficam AQUI, no adapter, e não espalhados
 * pelos componentes: quando a cotação vier do backend, some este arquivo.
 */
@Injectable()
export class MockShippingService extends ShippingService {
  quote(_zipCode: string): Observable<ShippingOption[]> {
    return of<ShippingOption[]>([
      { id: 'normal', label: 'Normal', price: 19.9, estimatedDays: 7 },
      { id: 'express', label: 'Expressa', price: 34.9, estimatedDays: 3 },
      { id: 'pickup', label: 'Retirar no ponto parceiro', price: 0, estimatedDays: 5 },
    ]).pipe(delay(MOCK_LATENCY_MS));
  }
}

@Injectable()
export class MockPixService extends PixService {
  // O mock de Pix conversa com o mock de pedidos, como o webhook real
  // conversaria com o Order. Os dois só existem juntos em provideDemoApis().
  private readonly orders = inject(OrderService) as MockOrderService;

  createCharge(order: Order): Observable<PixCharge> {
    return defer(() =>
      of<PixCharge>({
        orderId: order.id,
        amount: order.total,
        // Código claramente fictício: um BR Code "de verdade" poderia ser
        // colado num app de banco.
        copyPasteCode: `BNESHOP-PIX-DEMONSTRACAO-PEDIDO-${order.number}`,
        expiresAt: new Date(Date.now() + PIX_TTL_MS).toISOString(),
      })
    ).pipe(delay(MOCK_LATENCY_MS));
  }

  confirmDemoPayment(orderId: string): Observable<void> {
    return defer(() => {
      this.orders.setStatus(orderId, 'preparing');
      return of(undefined);
    }).pipe(delay(MOCK_LATENCY_MS));
  }
}
