import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product';

/** Produto no formato que o Catalog devolve (ProductDto). */
const apiProduct = (id: string, name = `Produto ${id}`) => ({
  id,
  name,
  price: 10,
  description: '',
  category: 'teste',
  image: `${id}.jpg`,
  rating: { rate: 4, count: 1 },
});

const FILTER_URL = '/api/catalog/product/filter';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getByIds envia os ids como ?ids=a&ids=b (e não ?params=...)', () => {
    service.getByIds(['a', 'b']).subscribe();

    const req = http.expectOne((r) => r.url.endsWith(FILTER_URL));
    expect(req.request.params.getAll('ids')).toEqual(['a', 'b']);
    expect(req.request.params.has('params')).toBeFalse();
    req.flush([apiProduct('a'), apiProduct('b')]);
  });

  it('getByIds busca na API só os ids que faltam no cache', () => {
    service.getByIds(['a']).subscribe();
    http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush([apiProduct('a')]);

    let result: Product[] = [];
    service.getByIds(['a', 'b']).subscribe((products) => (result = products));

    const req = http.expectOne((r) => r.url.endsWith(FILTER_URL));
    expect(req.request.params.getAll('ids')).toEqual(['b']);
    req.flush([apiProduct('b')]);

    expect(result.map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('getByIds não chama a API quando tudo já está em cache', () => {
    service.getByIds(['a', 'b']).subscribe();
    http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush([apiProduct('a'), apiProduct('b')]);

    let result: Product[] = [];
    service.getByIds(['b']).subscribe((products) => (result = products));

    http.expectNone((r) => r.url.endsWith(FILTER_URL));
    expect(result.map((p) => p.id)).toEqual(['b']);
  });

  it('getAll não confunde cache parcial (do carrinho) com o catálogo inteiro', () => {
    service.getByIds(['a']).subscribe();
    http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush([apiProduct('a')]);

    let result: Product[] = [];
    service.getAll().subscribe((products) => (result = products));

    const req = http.expectOne((r) => r.url.endsWith(FILTER_URL));
    expect(req.request.params.keys()).toEqual([]);
    req.flush([apiProduct('a'), apiProduct('b'), apiProduct('c')]);

    expect(result.length).toBe(3);
  });

  it('getAll compartilha a mesma requisição entre assinaturas simultâneas', () => {
    service.getAll().subscribe();
    service.getOffers().subscribe();

    http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush([apiProduct('a')]);
  });

  it('getAll tenta de novo depois de uma falha', () => {
    service.getAll().subscribe({ error: () => {} });
    http
      .expectOne((r) => r.url.endsWith(FILTER_URL))
      .flush(null, { status: 530, statusText: 'Origin Unreachable' });

    let result: Product[] = [];
    service.getAll().subscribe((products) => (result = products));
    http.expectOne((r) => r.url.endsWith(FILTER_URL)).flush([apiProduct('a')]);

    expect(result.length).toBe(1);
  });
});
