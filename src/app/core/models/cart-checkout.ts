/**
 * Contrato do `POST /api/Cart/checkout` (Cart.WebApi, CartCheckoutRequest).
 * Espelha os records AddressDto e CustomerDto de BuildInBlocks.Messaging.
 *
 * O AddressDto não tem complemento nem bairro: o front junta os dois em
 * `street`. Débito registrado no ADR até o DTO ganhar esses campos.
 */
export interface AddressDto {
  name: string;
  street: string;
  number: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export interface CustomerDto {
  /** CPF só com dígitos. */
  documento: string;
  name: string;
  email: string;
}

export interface CartCheckoutRequest {
  shippingAddress: AddressDto;
  billingAddress: AddressDto;
  customer: CustomerDto;
}
