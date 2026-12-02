import { Component, computed, inject, input, output, signal } from '@angular/core';
import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CartProduct } from '../../../../core/models/cart-product';
import { CartApiService } from '../../../../core/services/cart-api.service';
import { NotificationHandlerService } from '../../../../core/services/notification-handler.service';

/**
 * Um item do carrinho. Ele chama a API, mas NÃO altera o estado: avisa o pai
 * (quantityChange / removed), que é o dono da lista. Mutar o objeto recebido
 * por input passava por fora dos signals, e o total e a lista não reagiam.
 */
@Component({
  selector: 'app-cart-product',
  imports: [CurrencyPipe, NgOptimizedImage, RouterLink],
  templateUrl: './cart-product.component.html',
})
export class CartProductComponent {
  readonly cartProduct = input.required<CartProduct>();
  readonly quantityChange = output<number>();
  readonly removed = output<void>();

  private readonly cartApiService = inject(CartApiService);
  private readonly notification = inject(NotificationHandlerService);

  protected readonly product = computed(() => this.cartProduct().product);

  /** Trava os botões enquanto há requisição em andamento (evita clique duplo). */
  protected readonly pending = signal(false);

  /** O PUT do Cart recebe um DELTA (+1 / -1) e devolve a quantidade resultante. */
  protected changeQuantity(delta: 1 | -1): void {
    if (this.pending()) {
      return;
    }
    this.pending.set(true);

    this.cartApiService
      .Atualizar({ productId: this.product().id, quantity: delta })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: (item) => {
          this.quantityChange.emit(item.quantity);
          this.notification.handleHttpSuccess('Quantidade atualizada com sucesso!');
        },
        error: (error) => this.notification.handleHttpError(error),
      });
  }

  protected remove(): void {
    if (this.pending()) {
      return;
    }
    this.pending.set(true);

    this.cartApiService
      .Remover(this.product().id)
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => {
          this.removed.emit();
          this.notification.handleHttpSuccess('Produto removido do carrinho.');
        },
        error: (error) => this.notification.handleHttpError(error),
      });
  }
}
