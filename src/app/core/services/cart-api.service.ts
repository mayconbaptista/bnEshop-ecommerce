import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Product } from '../models/product';
import { CartItem } from '../models/cart-item';
import { CartCheckoutRequest } from '../models/cart-checkout';

@Injectable({
  providedIn: 'root'
})
export class CartApiService {

  private http = inject(HttpClient);
  private baseService = inject(ApiService);
  private apiCartUrl = 'api/Cart';

  constructor() { }

  public Adicionar(item:CartItem): Observable<CartItem> {
    return this.baseService.post<CartItem>(`${this.apiCartUrl}/add`, item);
  }

  public Atualizar(data:CartItem): Observable<CartItem> {
    return this.baseService.put<CartItem>(`${this.apiCartUrl}/update`, data);
  }

  public Remover(productId: string): Observable<void> {
    return this.baseService.delete<void>(`${this.apiCartUrl}/remove/${productId}`);
  }

  public listarTodos(): Observable<CartItem[]>{
    return this.baseService.get<CartItem[]>(`${this.apiCartUrl}/itens`);
  }

  /**
   * Fecha o carrinho e publica o evento que cria o pedido no Order.
   * Responde 204 sem corpo: o id do pedido não volta para o front.
   */
  public finalizar(request: CartCheckoutRequest): Observable<void> {
    return this.baseService.post<void>(`${this.apiCartUrl}/checkout`, request);
  }
}
