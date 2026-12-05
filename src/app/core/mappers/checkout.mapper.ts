import { AddressDraft } from '../models/address';
import { AddressDto, CartCheckoutRequest } from '../models/cart-checkout';
import { CartProduct } from '../models/cart-product';
import { OrderItem } from '../models/order';
import { onlyDigits } from '../utils/br-format';

export interface CheckoutCustomer {
  fullName: string;
  cpf: string;
  email: string;
}

/**
 * O AddressDto do backend não tem complemento nem bairro. Para não perder a
 * informação na entrega, os dois entram em `street`:
 * "Rua X, Apto 12 - Centro". Débito no ADR até o DTO ganhar os campos.
 */
export function toAddressDto(address: AddressDraft): AddressDto {
  const complement = address.complement.trim() ? `, ${address.complement.trim()}` : '';
  return {
    name: address.recipient,
    street: `${address.street.trim()}${complement} - ${address.district.trim()}`,
    number: address.number.trim(),
    city: address.city.trim(),
    state: address.state.toUpperCase(),
    country: 'BR',
    zipCode: onlyDigits(address.zipCode),
  };
}

/** A tela não pede endereço de cobrança: no Pix ele é o mesmo da entrega. */
export function toCartCheckoutRequest(address: AddressDraft, customer: CheckoutCustomer): CartCheckoutRequest {
  const dto = toAddressDto(address);
  return {
    shippingAddress: dto,
    billingAddress: dto,
    customer: {
      documento: onlyDigits(customer.cpf),
      name: customer.fullName.trim(),
      email: customer.email,
    },
  };
}

/** Foto do carrinho no momento da compra: o pedido não muda se o preço mudar depois. */
export function toOrderItems(cart: CartProduct[]): OrderItem[] {
  return cart.map(({ product, quantity }) => ({
    productId: product.id,
    name: product.name,
    imageUrl: product.urlImg,
    unitPrice: product.price,
    quantity,
  }));
}
