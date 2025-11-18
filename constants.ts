
import { Category, PaymentMethod } from './types';

export const PALETTE = [
  '#2dd4bf', // teal
  '#f472b6', // pink
  '#fbbf24', // amber
  '#818cf8', // indigo
  '#a3e635', // lime
  '#f87171', // red
  '#60a5fa', // blue
  '#c084fc', // purple
  '#fb923c', // orange
  '#4ade80', // green
  '#94a3b8', // slate
  '#e11d48'  // rose
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', color: PALETTE[0] },
  { id: 'entertainment', name: 'Entertainment', color: PALETTE[1] },
  { id: 'travel', name: 'Travelling', color: PALETTE[2] },
  { id: 'groceries', name: 'Groceries', color: PALETTE[3] },
  { id: 'bills', name: 'Bills', color: PALETTE[4] },
  { id: 'rent', name: 'Rent', color: PALETTE[5] },
  { id: 'shopping', name: 'Shopping', color: PALETTE[6] },
  { id: 'health', name: 'Health', color: PALETTE[7] },
  { id: 'education', name: 'Education', color: PALETTE[8] },
  { id: 'savings', name: 'Savings', color: PALETTE[9] },
  { id: 'other', name: 'Other', color: PALETTE[10] },
];

export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'cash', name: 'Cash' },
  { id: 'card', name: 'Card' },
  { id: 'upi', name: 'UPI' },
];
