import { CartItem, MenuItem, OrderStatus } from '../types/restaurant';

export const TAX_RATE = 0.0825; // 8.25% standard restaurant sales tax

export function calculateCartItemTotal(
  basePrice: number,
  quantity: number,
  optionsPrice: number
): number {
  return Number(((basePrice + optionsPrice) * quantity).toFixed(2));
}

export function calculateSubtotal(items: CartItem[]): number {
  const sum = items.reduce((acc, item) => acc + item.itemTotal, 0);
  return Number(sum.toFixed(2));
}

export function calculateTax(subtotal: number, rate: number = TAX_RATE): number {
  return Number((subtotal * rate).toFixed(2));
}

export function calculateTip(subtotal: number, tipPercent: number): number {
  if (tipPercent <= 0) return 0;
  return Number(((subtotal * tipPercent) / 100).toFixed(2));
}

export function calculateOrderTotal(
  subtotal: number,
  tax: number,
  tip: number,
  discount: number = 0
): number {
  const total = Math.max(0, subtotal + tax + tip - discount);
  return Number(total.toFixed(2));
}

export function splitBill(
  total: number,
  splitCount: number
): { perPerson: number; remainder: number } {
  if (splitCount <= 1) {
    return { perPerson: total, remainder: 0 };
  }
  const perPerson = Number((Math.floor((total / splitCount) * 100) / 100).toFixed(2));
  const remainder = Number((total - perPerson * splitCount).toFixed(2));
  return { perPerson, remainder };
}

/**
 * Validates a credit card number using Luhn's algorithm and detects card brand.
 */
export function validateCreditCard(cardNumber: string): {
  isValid: boolean;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';
  formatted: string;
} {
  const clean = cardNumber.replace(/\D/g, '');

  let cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown' = 'unknown';
  if (/^4[0-9]{0,18}$/.test(clean)) {
    cardType = 'visa';
  } else if (/^(5[1-5][0-9]{0,14}|2(22[1-9][0-9]{0,12}|2[3-9][0-9]{0,13}|[3-6][0-9]{0,14}|7[0-1][0-9]{0,13}|720[0-9]{0,12}))$/.test(clean)) {
    cardType = 'mastercard';
  } else if (/^3[47][0-9]{0,13}$/.test(clean)) {
    cardType = 'amex';
  } else if (/^6(?:011|5[0-9]{2})[0-9]{0,12}$/.test(clean)) {
    cardType = 'discover';
  }

  // Format with spaces
  let formatted = '';
  if (cardType === 'amex') {
    // 4-6-5 format
    const p1 = clean.substring(0, 4);
    const p2 = clean.substring(4, 10);
    const p3 = clean.substring(10, 15);
    formatted = [p1, p2, p3].filter(Boolean).join(' ');
  } else {
    // 4-4-4-4 format
    const matches = clean.substring(0, 16).match(/.{1,4}/g);
    formatted = matches ? matches.join(' ') : clean;
  }

  // Length check: Amex is 15 digits, Visa/Mastercard/Discover are 16 digits
  const expectedLength = cardType === 'amex' ? 15 : 16;
  if (clean.length !== expectedLength) {
    return { isValid: false, cardType, formatted };
  }

  // Luhn Check
  let sum = 0;
  let shouldDouble = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let digit = parseInt(clean.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  const isValid = sum % 10 === 0;
  return { isValid, cardType, formatted };
}

/**
 * Validates expiration date (MM/YY)
 */
export function validateCardExpiry(monthStr: string, yearStr: string): boolean {
  const month = parseInt(monthStr, 10);
  const year = parseInt(yearStr, 10);

  if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
    return false;
  }

  const fullYear = year < 100 ? 2000 + year : year;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && month < currentMonth) return false;
  if (fullYear > currentYear + 20) return false;

  return true;
}

/**
 * Validates CVV based on card type (3 digits for Visa/Mastercard, 4 for Amex)
 */
export function validateCVV(cvv: string, cardType: string = 'unknown'): boolean {
  const clean = cvv.trim();
  if (cardType === 'amex') {
    return /^[0-9]{4}$/.test(clean);
  }
  return /^[0-9]{3}$/.test(clean);
}

/**
 * Filter menu items by search query, category, and dietary options
 */
export function filterMenuItems(
  items: MenuItem[],
  searchQuery: string = '',
  selectedCategory: string = 'all',
  dietaryFilter: string = 'all'
): MenuItem[] {
  const query = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    // Category match
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }

    // Dietary filter
    if (dietaryFilter !== 'all' && !item.dietary.includes(dietaryFilter as any)) {
      return false;
    }

    // Search query match
    if (query) {
      const matchName = item.name.toLowerCase().includes(query);
      const matchDesc = item.description.toLowerCase().includes(query);
      const matchDietary = item.dietary.some((tag) => tag.toLowerCase().includes(query));
      return matchName || matchDesc || matchDietary;
    }

    return true;
  });
}

/**
 * State machine for restaurant orders
 */
export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  switch (current) {
    case 'new':
      return 'preparing';
    case 'preparing':
      return 'ready';
    case 'ready':
      return 'served';
    case 'served':
      return 'completed';
    default:
      return null;
  }
}

export function formatCurrency(amount: number): string {
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.001;
  return `Rs. ${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount)}`;
}

export function generateOrderNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `#M360-${code}`;
}
