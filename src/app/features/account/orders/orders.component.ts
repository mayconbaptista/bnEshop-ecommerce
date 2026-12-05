import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { concatMap, finalize, from, toArray } from 'rxjs';
import { Order, OrderStatus } from '../../../core/models/order';
import { CartApiService } from '../../../core/services/cart-api.service';
import { OrderService } from '../../../core/services/demo-apis';
import { NotificationHandlerService } from '../../../core/services/notification-handler.service';
import { DemoNoticeComponent } from '../../../shared/components/demo-notice/demo-notice.component';

type OrdersStatus = 'loading' | 'ready' | 'error';
type OrderFilter = 'all' | 'active' | 'delivered' | 'cancelled';

interface StatusView {
  label: string;
  badge: string;
  /** Quantos passos de "Pago → Em separação → Enviado → Entregue" já foram. */
  progress: number;
  group: Exclude<OrderFilter, 'all'>;
}

/** Tradução de status para a tela. Fica num mapa só, fora do template. */
const STATUS_VIEW: Record<OrderStatus, StatusView> = {
  awaiting_payment: { label: 'Aguardando pagamento', badge: 'bg-amber-100 text-amber-950', progress: 0, group: 'active' },
  preparing: { label: 'Em separação', badge: 'bg-blue-100 text-blue-950', progress: 2, group: 'active' },
  shipped: { label: 'Enviado', badge: 'bg-blue-100 text-blue-950', progress: 3, group: 'active' },
  delivered: { label: 'Entregue', badge: 'bg-green-100 text-green-950', progress: 4, group: 'delivered' },
  cancelled: { label: 'Cancelado', badge: 'bg-gray-100 text-gray-800', progress: 0, group: 'cancelled' },
};

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'active', label: 'Em andamento' },
  { id: 'delivered', label: 'Entregues' },
  { id: 'cancelled', label: 'Cancelados' },
];

@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink, DemoNoticeComponent],
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly cartApi = inject(CartApiService);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly filters = FILTERS;
  protected readonly steps = ['Pago', 'Em separação', 'Enviado', 'Entregue'];

  protected readonly status = signal<OrdersStatus>('loading');
  protected readonly orders = signal<Order[]>([]);
  protected readonly filter = signal<OrderFilter>('all');
  protected readonly search = signal('');
  protected readonly rebuying = signal<string | null>(null);

  protected readonly visible = computed(() => {
    const filter = this.filter();
    const term = this.search().trim().toLowerCase();
    return this.orders().filter((order) => {
      const inFilter = filter === 'all' || STATUS_VIEW[order.status].group === filter;
      const inSearch =
        !term ||
        order.number.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term));
      return inFilter && inSearch;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');
    this.orderService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (orders) => {
          this.orders.set(orders);
          this.status.set('ready');
        },
        error: () => this.status.set('error'),
      });
  }

  protected view(order: Order): StatusView {
    return STATUS_VIEW[order.status];
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  /**
   * "Comprar novamente" usa o Cart de verdade: adiciona item a item e abre o
   * carrinho. concatMap mantém a ordem e não dispara N POSTs em paralelo.
   */
  protected buyAgain(order: Order): void {
    this.rebuying.set(order.id);
    from(order.items)
      .pipe(
        concatMap((item) => this.cartApi.Adicionar({ productId: item.productId, quantity: item.quantity })),
        toArray(),
        finalize(() => this.rebuying.set(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.router.navigateByUrl('/cart'),
        error: (error: HttpErrorResponse) => this.notification.handleHttpError(error),
      });
  }
}
