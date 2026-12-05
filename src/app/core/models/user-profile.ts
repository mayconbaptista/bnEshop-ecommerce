export interface UserProfile {
  fullName: string;
  phone: string;
  cpf: string;
  /** yyyy-MM-dd, o formato do <input type="date">. */
  birthDate: string;
  notifyOrders: boolean;
  notifyOffers: boolean;
}
