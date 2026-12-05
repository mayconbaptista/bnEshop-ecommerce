/** Endereço salvo na conta (área do cliente e checkout). */
export interface CustomerAddress {
  id: string;
  /** Apelido livre: Casa, Trabalho… */
  nickname: string;
  recipient: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  /** UF, duas letras. */
  state: string;
  isDefault: boolean;
}

export type AddressDraft = Omit<CustomerAddress, 'id' | 'isDefault'>;
