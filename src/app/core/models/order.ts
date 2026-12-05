import { AddressDraft } from './address';

export type OrderStatus = 'awaiting_payment' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export type ShippingOptionId = 'normal' | 'express' | 'pickup';

export interface ShippingOption {
  id: ShippingOptionId;
  label: string;
  /** Em reais. Quem define é o backend (cotação); o front só exibe. */
  price: number;
  estimatedDays: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  /** Código curto exibido ao cliente. */
  number: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  address: AddressDraft;
  shipping: ShippingOption;
  subtotal: number;
  total: number;
}

export type OrderDraft = Omit<Order, 'id' | 'number' | 'createdAt' | 'status'>;

export interface PixCharge {
  orderId: string;
  amount: number;
  copyPasteCode: string;
  /** ISO 8601. */
  expiresAt: string;
}
