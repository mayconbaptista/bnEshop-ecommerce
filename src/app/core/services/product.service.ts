import { Injectable, inject } from '@angular/core';
import { Product } from '../models/product';
import { Observable, map, of, shareReplay, tap } from 'rxjs';
import { ProductApiService } from './product-api.service';

/**
 * Cache do catálogo em memória, compartilhado pela vitrine, pela página de
 * produto e pelo carrinho. São duas estruturas, porque ter ALGUNS produtos
 * em cache não significa ter o catálogo INTEIRO:
 *
 * - `byId`: índice de consulta com todo produto que já veio da API.
 * - `catalog$`: a lista completa, na ordem da API, usada pela vitrine.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private productApiService = inject(ProductApiService);

  private readonly byId = new Map<string, Product>();
  private catalog$?: Observable<Product[]>;

  getAll(): Observable<Product[]> {
    // shareReplay(1): a home assina getAll() em mais de um lugar ao mesmo
    // tempo (ofertas e lista) e todos reaproveitam a MESMA requisição. Se ela
    // falhar, o shareReplay se desfaz e a próxima assinatura tenta de novo.
    this.catalog$ ??= this.productApiService.getProducts().pipe(
      tap((products) => this.remember(products)),
      shareReplay(1)
    );

    return this.catalog$;
  }

  /** Devolve os produtos pedidos, indo à API só pelos ids que faltam no cache. */
  getByIds(ids: string[]): Observable<Product[]> {
    const wanted = [...new Set(ids)];
    const missing = wanted.filter((id) => !this.byId.has(id));
    const fromCache = () =>
      wanted
        .map((id) => this.byId.get(id))
        .filter((product): product is Product => product !== undefined);

    if (missing.length === 0) {
      return of(fromCache());
    }

    return this.productApiService.filterProducts(missing).pipe(
      tap((products) => this.remember(products)),
      map(fromCache)
    );
  }

  getOffers(): Observable<Product[]> {
    const numberOfOffers = 5;
    return this.getAll().pipe(
      map((products) => products.slice(0, numberOfOffers))
    );
  }

  getById(id: string): Observable<Product | undefined> {
    const cached = this.byId.get(id);
    if (cached) {
      return of(cached);
    }

    return this.productApiService.getProduct(id).pipe(
      tap((product) => {
        if (product) {
          this.remember([product]);
        }
      })
    );
  }

  private remember(products: Product[]): void {
    products.forEach((product) => this.byId.set(product.id, product));
  }
}
