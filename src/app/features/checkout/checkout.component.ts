import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, interval, map, of, startWith, switchMap } from 'rxjs';
import { toCartCheckoutRequest, toOrderItems } from '../../core/mappers/checkout.mapper';
import { AddressDraft, CustomerAddress } from '../../core/models/address';
import { CartProduct } from '../../core/models/cart-product';
import { Order, OrderItem, PixCharge, ShippingOption, ShippingOptionId } from '../../core/models/order';
import { AuthSessionService } from '../../core/services/auth-session.service';
import { CartApiService } from '../../core/services/cart-api.service';
import { CartService } from '../../core/services/cart.service';
import {
  AccountService,
  AddressService,
  OrderService,
  PixService,
  ShippingService,
} from '../../core/services/demo-apis';
import { NotificationHandlerService } from '../../core/services/notification-handler.service';
import { cpfValidator } from '../../core/validators/br-validators';
import { buildAddressForm, readAddressForm } from '../../shared/components/address-form/address-form';
import { AddressStepComponent, CustomerFormGroup, NEW_ADDRESS } from './components/address-step/address-step.component';
import { CheckoutStep, CheckoutStepsComponent } from './components/checkout-steps/checkout-steps.component';
import { ConfirmationComponent } from './components/confirmation/confirmation.component';
import { DeliveryStepComponent } from './components/delivery-step/delivery-step.component';
import { OrderSummaryComponent } from './components/order-summary/order-summary.component';
import { PixStepComponent } from './components/pix-step/pix-step.component';

type CartStatus = 'loading' | 'ready' | 'empty' | 'error';

/**
 * Container do checkout: dono de TODO o estado das etapas. Os filhos só
 * recebem inputs e emitem eventos.
 *
 * Etapa em signal, e não uma rota por etapa: o estado (endereço, frete,
 * pedido) fica num lugar só e não some ao trocar de rota. O custo é não ter
 * deep link para "/checkout/entrega"; a exceção é `?pedido=<id>`, que retoma o
 * Pix de um pedido aguardando pagamento (vem de "Meus pedidos").
 */
@Component({
  selector: 'app-checkout',
  imports: [
    RouterLink,
    CheckoutStepsComponent,
    OrderSummaryComponent,
    AddressStepComponent,
    DeliveryStepComponent,
    PixStepComponent,
    ConfirmationComponent,
  ],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notification = inject(NotificationHandlerService);
  private readonly session = inject(AuthSessionService);
  private readonly cartService = inject(CartService);
  private readonly cartApi = inject(CartApiService);
  private readonly addressService = inject(AddressService);
  private readonly accountService = inject(AccountService);
  private readonly shippingService = inject(ShippingService);
  private readonly orderService = inject(OrderService);
  private readonly pixService = inject(PixService);

  /** `?pedido=<id>`: retoma o pagamento de um pedido existente. */
  readonly pedido = input<string>();

  protected readonly step = signal<CheckoutStep>('address');
  protected readonly cartStatus = signal<CartStatus>('loading');
  protected readonly cart = signal<CartProduct[]>([]);

  protected readonly addresses = signal<CustomerAddress[]>([]);
  protected readonly addressesLoading = signal(true);
  protected readonly selectedAddress = signal<string>(NEW_ADDRESS);
  protected readonly chosenAddress = signal<AddressDraft | null>(null);

  protected readonly shippingOptions = signal<ShippingOption[]>([]);
  protected readonly shippingLoading = signal(false);
  protected readonly shippingId = signal<ShippingOptionId | null>(null);

  protected readonly order = signal<Order | null>(null);
  protected readonly charge = signal<PixCharge | null>(null);
  protected readonly copied = signal(false);
  protected readonly busy = signal(false);

  protected readonly email = computed(() => this.session.user()?.email ?? '');

  protected readonly addressForm = buildAddressForm(this.fb);
  protected readonly saveAddress = this.fb.control(true);
  protected readonly customerForm: CustomerFormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    cpf: ['', [Validators.required, cpfValidator]],
  });

  /**
   * Relógio da contagem regressiva do Pix. Só "bate" enquanto há cobrança:
   * um interval sempre ligado dispararia change detection a cada segundo em
   * todas as etapas. toSignal cancela a assinatura ao destruir o componente.
   */
  private readonly now = toSignal(
    toObservable(this.charge).pipe(
      switchMap((charge) =>
        charge ? interval(1000).pipe(startWith(0), map(() => Date.now())) : of(Date.now())
      )
    ),
    { initialValue: Date.now() }
  );

  protected readonly remainingMs = computed(() => {
    const charge = this.charge();
    return charge ? Date.parse(charge.expiresAt) - this.now() : 0;
  });

  /** Depois de criado o pedido, o resumo mostra o pedido, não mais o carrinho. */
  protected readonly summaryItems = computed<OrderItem[]>(() => this.order()?.items ?? toOrderItems(this.cart()));

  protected readonly selectedShipping = computed(
    () => this.order()?.shipping ?? this.shippingOptions().find((o) => o.id === this.shippingId()) ?? null
  );

  protected readonly subtotal = computed(() =>
    this.summaryItems().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );

  /**
   * Soma de exibição. O total COBRADO tem de vir do backend (Order), que
   * conhece preço e frete de verdade; hoje o Cart.checkout não devolve valor.
   */
  protected readonly total = computed(
    () => this.order()?.total ?? this.subtotal() + (this.selectedShipping()?.price ?? 0)
  );

  ngOnInit(): void {
    const orderId = this.pedido();
    if (orderId) {
      this.resumeOrder(orderId);
      return;
    }
    this.loadCart();
    this.loadAddresses();
    this.prefillCustomer();
  }

  // ---------- carregamento ----------

  protected loadCart(): void {
    this.cartStatus.set('loading');
    this.cartService
      .loadProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.cart.set(products);
          this.cartStatus.set(products.length ? 'ready' : 'empty');
        },
        error: () => this.cartStatus.set('error'),
      });
  }

  private loadAddresses(): void {
    this.addressService
      .list()
      .pipe(
        finalize(() => this.addressesLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((addresses) => {
        this.addresses.set(addresses);
        const preferred = addresses.find((a) => a.isDefault) ?? addresses[0];
        this.selectedAddress.set(preferred?.id ?? NEW_ADDRESS);
        // Já tem endereços: o "salvar" vem desmarcado para não duplicar.
        this.saveAddress.setValue(addresses.length === 0);
      });
  }

  /** Nome e CPF da área do cliente, se a pessoa já preencheu lá. */
  private prefillCustomer(): void {
    this.accountService
      .getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((profile) => {
        if (!this.customerForm.dirty) {
          this.customerForm.patchValue({ fullName: profile.fullName, cpf: profile.cpf });
        }
      });
  }

  private resumeOrder(orderId: string): void {
    this.cartStatus.set('loading');
    this.orderService
      .get(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((order) => {
        if (!order || order.status !== 'awaiting_payment') {
          this.router.navigateByUrl('/conta/pedidos');
          return;
        }
        this.order.set(order);
        this.cartStatus.set('ready');
        this.step.set('payment');
        this.createCharge(order);
      });
  }

  // ---------- etapa 1: endereço ----------

  protected goToDelivery(): void {
    const isNew = this.selectedAddress() === NEW_ADDRESS;
    if (this.customerForm.invalid || (isNew && this.addressForm.invalid)) {
      this.customerForm.markAllAsTouched();
      this.addressForm.markAllAsTouched();
      return;
    }

    const address = isNew
      ? readAddressForm(this.addressForm)
      : this.addresses().find((a) => a.id === this.selectedAddress())!;

    if (isNew && this.saveAddress.value) {
      // Salvar o endereço não bloqueia a compra: se falhar, segue sem ele.
      this.addressService
        .add(address, this.addresses().length === 0)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((saved) => {
          this.addresses.update((list) => [...list, saved]);
          this.selectedAddress.set(saved.id);
        });
    }

    this.chosenAddress.set(address);
    this.step.set('delivery');
    this.quoteShipping(address.zipCode);
  }

  private quoteShipping(zipCode: string): void {
    this.shippingLoading.set(true);
    this.shippingService
      .quote(zipCode)
      .pipe(
        finalize(() => this.shippingLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((options) => {
        this.shippingOptions.set(options);
        if (!options.some((o) => o.id === this.shippingId())) {
          this.shippingId.set(options[0]?.id ?? null);
        }
      });
  }

  // ---------- etapa 2: entrega → cria o pedido ----------

  /**
   * Chama o Cart de verdade. Ele fecha o carrinho e publica o evento que cria
   * o pedido no Order. Depois disso não dá para voltar às etapas anteriores.
   */
  protected placeOrder(): void {
    const address = this.chosenAddress();
    const shipping = this.selectedShipping();
    if (!address || !shipping || this.busy()) {
      return;
    }

    const { fullName, cpf } = this.customerForm.getRawValue();
    const items = toOrderItems(this.cart());
    const subtotal = this.subtotal();
    this.busy.set(true);

    this.cartApi
      .finalizar(toCartCheckoutRequest(address, { fullName, cpf, email: this.email() }))
      .pipe(
        switchMap(() =>
          this.orderService.register({
            items,
            address,
            shipping,
            subtotal,
            total: subtotal + shipping.price,
          })
        ),
        finalize(() => this.busy.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (order) => {
          this.order.set(order);
          this.step.set('payment');
          this.createCharge(order);
        },
        error: (error: HttpErrorResponse) => this.notification.handleHttpError(error),
      });
  }

  // ---------- etapa 3: Pix ----------

  protected createCharge(order: Order | null = this.order()): void {
    if (!order) {
      return;
    }
    this.charge.set(null);
    this.pixService
      .createCharge(order)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((charge) => this.charge.set(charge));
  }

  protected copyPixCode(): void {
    const code = this.charge()?.copyPasteCode;
    if (!code) {
      return;
    }
    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2500);
      })
      .catch(() => this.copied.set(false));
  }

  protected confirmDemoPayment(): void {
    const order = this.order();
    if (!order || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.pixService
      .confirmDemoPayment(order.id)
      .pipe(
        finalize(() => this.busy.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.order.set({ ...order, status: 'preparing' });
        this.step.set('done');
      });
  }

  // ---------- navegação ----------

  protected backTo(step: CheckoutStep): void {
    if (!this.order()) {
      this.step.set(step);
    }
  }
}
