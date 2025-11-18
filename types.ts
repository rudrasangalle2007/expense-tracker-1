
export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  currency: string;
  categoryId: string;
  subcategory?: string;
  paymentMethodId: string;
  merchant?: string;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
}
