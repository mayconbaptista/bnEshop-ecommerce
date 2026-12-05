import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of } from 'rxjs';
import { AddressDraft, CustomerAddress } from '../../models/address';
import { AddressService } from '../demo-apis';
import { MOCK_LATENCY_MS, MockStore, newId } from './mock-store';

const KEY = 'addresses';

@Injectable()
export class MockAddressService extends AddressService {
  private readonly store = inject(MockStore);

  list(): Observable<CustomerAddress[]> {
    // defer: lê o storage na hora da assinatura, não na criação do Observable.
    return defer(() => of(this.sorted(this.all()))).pipe(delay(MOCK_LATENCY_MS));
  }

  add(draft: AddressDraft, makeDefault: boolean): Observable<CustomerAddress> {
    return defer(() => {
      const current = this.all();
      // O primeiro endereço vira o principal, marcado ou não.
      const isDefault = makeDefault || current.length === 0;
      const created: CustomerAddress = { ...draft, id: newId(), isDefault };
      const next = isDefault ? current.map((a) => ({ ...a, isDefault: false })) : current;
      this.save([...next, created]);
      return of(created);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  update(id: string, draft: AddressDraft): Observable<CustomerAddress> {
    return defer(() => {
      const current = this.all();
      const existing = current.find((a) => a.id === id);
      if (!existing) {
        throw new Error('Endereço não encontrado.');
      }
      const updated: CustomerAddress = { ...existing, ...draft };
      this.save(current.map((a) => (a.id === id ? updated : a)));
      return of(updated);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  remove(id: string): Observable<void> {
    return defer(() => {
      const remaining = this.all().filter((a) => a.id !== id);
      // Sem principal, o primeiro que sobrou assume.
      if (remaining.length && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      this.save(remaining);
      return of(undefined);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  setDefault(id: string): Observable<void> {
    return defer(() => {
      this.save(this.all().map((a) => ({ ...a, isDefault: a.id === id })));
      return of(undefined);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  private all(): CustomerAddress[] {
    return this.store.read<CustomerAddress[]>(KEY, []);
  }

  private save(addresses: CustomerAddress[]): void {
    this.store.write(KEY, addresses);
  }

  private sorted(addresses: CustomerAddress[]): CustomerAddress[] {
    return [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  }
}
