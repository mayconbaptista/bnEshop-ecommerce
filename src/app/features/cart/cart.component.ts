import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Observable, map, of, switchMap } from 'rxjs';
import { CartProductComponent } from './components/cart-product/cart-product.component';
import { CartProductLoadingComponent } from './components/cart-product-loading/cart-product-loading.component';
import { CartItem } from '../../core/models/cart-item';
import { CartProduct } from '../../core/models/cart-product';
import { CartApiService } from '../../core/services/cart-api.service';
import { ProductService } from '../../core/services/product.service';

/**
 * Estados da tela. Sem o 'loading', a lista começava vazia e o template
 * mostrava "Seu carrinho está vazio" enquanto a API ainda respondia.
 */
type CartStatus = 'loading' | 'ready' | 'unauthenticated' | 'error';

/**
 * Container do carrinho: é o ÚNICO dono da lista. Os itens
 * (CartProductComponent) chamam a API e avisam por eventos; quem atualiza o
 * estado é este componente, sempre de forma imutável.
 */
@Component({
  selector: 'app-cart',
  imports: [
    CartProductComponent,
    CartProductLoadingComponent,
    CurrencyPipe,
    RouterLink
  ],
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {

  private readonly cartApiService = inject(CartApiService);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly status = signal<CartStatus>('loading');
  protected readonly cartProducts = signal<CartProduct[]>([]);

  /** Quantos skeletons exibir enquanto carrega. */
  protected readonly skeletons = [1, 2, 3];

  protected readonly total = computed(() =>
    this.cartProducts().reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  );

  protected readonly canCheckout = computed(() =>
    this.status() === 'ready' && this.cartProducts().length > 0
  );

  ngOnInit(): void {
    this.loadCart();
  }

  protected loadCart(): void {
    this.status.set('loading');

    this.cartApiService
      .listarTodos()
      .pipe(
        switchMap((items) => this.attachProducts(items)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (cartProducts) => {
          this.cartProducts.set(cartProducts);
          this.status.set('ready');
        },
        error: (error: HttpErrorResponse) => {
          // Sem toast: o card de erro (com "Tentar novamente") já explica, e a
          // faixa global cuida do caso "backend desligado".
          this.status.set(error.status === 401 ? 'unauthenticated' : 'error');
        },
      });
  }

  /**
   * O carrinho é a fonte da verdade da QUANTIDADE; o catálogo só completa nome,
   * preço e imagem. Por isso o laço percorre os itens, não os produtos.
   */
  private attachProducts(items: CartItem[]): Observable<CartProduct[]> {
    if (items.length === 0) {
      return of([]);
    }

    return this.productService.getByIds(items.map((item) => item.productId)).pipe(
      map((products) => {
        const byId = new Map(products.map((product) => [product.id, product]));

        return items
          .filter((item) => byId.has(item.productId))
          .map((item) => ({ product: byId.get(item.productId)!, quantity: item.quantity }))
          .sort((a, b) => a.product.name.localeCompare(b.product.name));
      })
    );
  }

  protected onQuantityChange(productId: string, quantity: number): void {
    this.cartProducts.update((list) =>
      list
        .map((item) => (item.product.id === productId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  protected onRemoved(productId: string): void {
    this.cartProducts.update((list) => list.filter((item) => item.product.id !== productId));
  }
}
