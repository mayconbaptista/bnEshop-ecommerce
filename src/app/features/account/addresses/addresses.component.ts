import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Observable, finalize } from 'rxjs';
import { CustomerAddress } from '../../../core/models/address';
import { AddressService } from '../../../core/services/demo-apis';
import { formatCep } from '../../../core/utils/br-format';
import { AddressFormComponent } from '../../../shared/components/address-form/address-form.component';
import { buildAddressForm, fillAddressForm, readAddressForm } from '../../../shared/components/address-form/address-form';
import { DemoNoticeComponent } from '../../../shared/components/demo-notice/demo-notice.component';

type AddressesStatus = 'loading' | 'ready' | 'error';

/** `null`: form fechado; `'new'`: criando; id: editando aquele endereço. */
type Editing = null | 'new' | string;

@Component({
  selector: 'app-addresses',
  imports: [ReactiveFormsModule, AddressFormComponent, DemoNoticeComponent],
  templateUrl: './addresses.component.html',
})
export class AddressesComponent implements OnInit {
  private readonly addressService = inject(AddressService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly status = signal<AddressesStatus>('loading');
  protected readonly addresses = signal<CustomerAddress[]>([]);
  protected readonly editing = signal<Editing>(null);
  protected readonly saving = signal(false);
  /** Id do card com ação em andamento (tornar principal / remover). */
  protected readonly pendingId = signal<string | null>(null);

  protected readonly form = buildAddressForm(inject(FormBuilder).nonNullable);
  protected readonly makeDefault = signal(false);
  protected readonly formatCep = formatCep;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');
    this.addressService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (addresses) => {
          this.addresses.set(addresses);
          this.status.set('ready');
        },
        error: () => this.status.set('error'),
      });
  }

  protected startNew(): void {
    this.form.reset();
    this.makeDefault.set(this.addresses().length === 0);
    this.editing.set('new');
  }

  protected startEdit(address: CustomerAddress): void {
    fillAddressForm(this.form, address);
    this.editing.set(address.id);
  }

  protected cancel(): void {
    this.editing.set(null);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const editing = this.editing();
    const draft = readAddressForm(this.form);
    const request$: Observable<CustomerAddress> =
      editing === 'new'
        ? this.addressService.add(draft, this.makeDefault())
        : this.addressService.update(editing!, draft);

    this.saving.set(true);
    request$
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.toastr.success(editing === 'new' ? 'Endereço adicionado.' : 'Endereço atualizado.');
          this.editing.set(null);
          this.load(); // o service decide quem é o principal: relê em vez de adivinhar
        },
        error: (error: Error) => this.toastr.error(error.message),
      });
  }

  protected setDefault(address: CustomerAddress): void {
    this.runOnCard(address.id, this.addressService.setDefault(address.id), 'Endereço principal alterado.');
  }

  protected remove(address: CustomerAddress): void {
    const name = address.nickname || `${address.street}, ${address.number}`;
    if (!confirm(`Remover o endereço "${name}"?`)) {
      return;
    }
    this.runOnCard(address.id, this.addressService.remove(address.id), 'Endereço removido.');
  }

  private runOnCard(id: string, request$: Observable<void>, successMessage: string): void {
    this.pendingId.set(id);
    request$
      .pipe(
        finalize(() => this.pendingId.set(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.toastr.success(successMessage);
          this.load();
        },
        error: (error: Error) => this.toastr.error(error.message),
      });
  }
}
