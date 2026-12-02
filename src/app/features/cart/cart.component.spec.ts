import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { CartComponent } from './cart.component';

const CART_URL = '/api/Cart/itens';
const FILTER_URL = '/api/catalog/product/filter';

const apiProduct = (id: string, name: string) => ({
  id,
  name,
  price: 100,
  description: '',
  category: 'teste',
  image: `${id}.jpg`,
  rating: { rate: 4, count: 1 },
});

describe('CartComponent', () => {
  let fixture: ComponentFixture<CartComponent>;
  let http: HttpTestingController;
  let el: HTMLElement;

  /** Responde o Cart e o Catalog e renderiza o resultado. */
  function loadCart(items: { productId: string; quantity: number }[], products: ReturnType<typeof apiProduct>[]): void {
    http.expectOne((r) => r.url.endsWith(CART_URL)).flush(items);
    if (items.length > 0) {
      http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush(products);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CartComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
        provideToastr(),
      ],
    });

    fixture = TestBed.createComponent(CartComponent);
    http = TestBed.inject(HttpTestingController);
    el = fixture.nativeElement;
    fixture.detectChanges(); // ngOnInit -> GET /api/Cart/itens
  });

  afterEach(() => http.verify());

  it('mostra skeleton, e não "carrinho vazio", enquanto carrega', () => {
    expect(el.querySelectorAll('app-cart-product-loading').length).toBe(3);
    expect(el.textContent).not.toContain('Seu carrinho está vazio');

    loadCart([], []);
    expect(el.textContent).toContain('Seu carrinho está vazio');
  });

  it('renderiza imagem e quantidade já na primeira carga', () => {
    loadCart([{ productId: 'p1', quantity: 3 }], [apiProduct('p1', 'Mochila')]);

    const img = el.querySelector('app-cart-product img');
    expect(img?.getAttribute('src')).toContain('p1.jpg');
    expect(el.querySelector('app-cart-product [aria-live]')?.textContent?.trim()).toBe('3');
  });

  it('lista só os produtos do carrinho, com a quantidade de cada um', () => {
    loadCart(
      [{ productId: 'p2', quantity: 1 }, { productId: 'p1', quantity: 2 }],
      [apiProduct('p1', 'Boné'), apiProduct('p2', 'Mochila')]
    );

    const quantities = Array.from(el.querySelectorAll('app-cart-product [aria-live]')).map((q) => q.textContent?.trim());
    expect(quantities).toEqual(['2', '1']); // ordenado por nome: Boné, Mochila
    expect(el.textContent).toContain('R$'); // total renderizado
  });

  it('remover tira o item da tela', () => {
    loadCart([{ productId: 'p1', quantity: 1 }], [apiProduct('p1', 'Mochila')]);

    const remove = Array.from(el.querySelectorAll<HTMLButtonElement>('app-cart-product button')).find((b) =>
      b.textContent?.includes('Remover')
    );
    remove!.click();
    http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/api/Cart/remove/p1')).flush(null);
    fixture.detectChanges();

    expect(el.querySelectorAll('app-cart-product').length).toBe(0);
    expect(el.textContent).toContain('Seu carrinho está vazio');
  });

  it('pede login quando a API responde 401', () => {
    http.expectOne((r) => r.url.endsWith(CART_URL)).flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(el.textContent).toContain('Entre para ver seu carrinho');
  });
});
