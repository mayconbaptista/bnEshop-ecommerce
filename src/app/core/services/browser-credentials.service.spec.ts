import { TestBed } from '@angular/core/testing';

import { BrowserCredentialsService, PASSWORD_STORE, PasswordStore } from './browser-credentials.service';

describe('BrowserCredentialsService', () => {
  // Os specs não dependem do navegador: o Karma acessado pelo IP do WSL não é
  // contexto seguro, e lá o navigator.credentials nem existe.
  const setup = (store: PasswordStore | null) => {
    TestBed.configureTestingModule({ providers: [{ provide: PASSWORD_STORE, useValue: store }] });
    return TestBed.inject(BrowserCredentialsService);
  };

  it('repassa login, senha e nome ao gerenciador de senhas do navegador', () => {
    const store = jasmine.createSpy('store').and.resolveTo(undefined);

    setup(store).save({ id: 'maria@exemplo.com', password: '123456', name: 'Maria Silva' });

    expect(store).toHaveBeenCalledOnceWith({ id: 'maria@exemplo.com', password: '123456', name: 'Maria Silva' });
  });

  it('sem suporte do navegador (Firefox, Safari, http), não faz nada', () => {
    expect(() => setup(null).save({ id: 'maria@exemplo.com', password: '123456' })).not.toThrow();
  });

  it('não chama o navegador com login ou senha vazios', () => {
    const store = jasmine.createSpy('store').and.resolveTo(undefined);
    const service = setup(store);

    service.save({ id: '', password: '123456' });
    service.save({ id: 'maria@exemplo.com', password: '' });

    expect(store).not.toHaveBeenCalled();
  });

  it('a recusa do usuário não vira erro', async () => {
    const store = jasmine.createSpy('store').and.rejectWith(new DOMException('Recusado'));

    setup(store).save({ id: 'maria@exemplo.com', password: '123456' });
    await Promise.resolve();

    expect(store).toHaveBeenCalled();
  });

  it('um erro síncrono do navegador não quebra o login', () => {
    const store = jasmine.createSpy('store').and.throwError(new TypeError('dados inválidos'));

    expect(() => setup(store).save({ id: 'maria@exemplo.com', password: '123456' })).not.toThrow();
  });
});
