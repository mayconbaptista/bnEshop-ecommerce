import { Injectable, inject } from '@angular/core';
import { Observable, map, of, switchMap } from 'rxjs';
import { CartItem } from '../models/cart-item';
import { CartProduct } from '../models/cart-product';
import { CartApiService } from './cart-api.service';
import { ProductService } from './product.service';

/**
 * Junta o carrinho (Cart) com o catálogo (Catalog). Estava dentro do
 * CartComponent; o checkout precisa da mesma composição, e uma feature não
 * deve importar o interior de outra. Por isso subiu para o core.
 *
 * É uma agregação no front (duas chamadas). Um BFF ou um endpoint
 * `GET /Cart/itens?expand=product` faria isso numa ida só.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly cartApi = inject(CartApiService);
  private readonly productService = inject(ProductService);

  loadProducts(): Observable<CartProduct[]> {
    return this.cartApi.listarTodos().pipe(switchMap((items) => this.attachProducts(items)));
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
}
