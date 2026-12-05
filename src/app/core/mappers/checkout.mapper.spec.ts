import { AddressDraft } from '../models/address';
import { toAddressDto, toCartCheckoutRequest } from './checkout.mapper';

describe('checkout.mapper', () => {
  const address: AddressDraft = {
    nickname: 'Casa',
    recipient: 'Maria Silva',
    zipCode: '01310-100',
    street: 'Av. Paulista',
    number: '1000',
    complement: 'Apto 12',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'sp',
  };

  it('junta complemento e bairro em street, porque o AddressDto não tem esses campos', () => {
    expect(toAddressDto(address)).toEqual({
      name: 'Maria Silva',
      street: 'Av. Paulista, Apto 12 - Bela Vista',
      number: '1000',
      city: 'São Paulo',
      state: 'SP',
      country: 'BR',
      zipCode: '01310100',
    });
  });

  it('sem complemento, não deixa vírgula sobrando', () => {
    expect(toAddressDto({ ...address, complement: '  ' }).street).toBe('Av. Paulista - Bela Vista');
  });

  it('monta o CartCheckoutRequest com CPF só em dígitos e cobrança igual à entrega', () => {
    const request = toCartCheckoutRequest(address, {
      fullName: ' Maria Silva ',
      cpf: '529.982.247-25',
      email: 'maria@exemplo.com',
    });

    expect(request.customer).toEqual({ documento: '52998224725', name: 'Maria Silva', email: 'maria@exemplo.com' });
    expect(request.billingAddress).toEqual(request.shippingAddress);
  });
});
