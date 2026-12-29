import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartItemTotal,
  calculateSubtotal,
  calculateTax,
  calculateTip,
  calculateOrderTotal,
  splitBill,
  validateCreditCard,
  validateCardExpiry,
  validateCVV,
  filterMenuItems,
  getNextOrderStatus,
  formatCurrency,
} from './orderLogic';
import { CartItem, MenuItem } from '../types/restaurant';

test('calculateCartItemTotal multiplies unit price plus options by quantity', () => {
  const total = calculateCartItemTotal(14.50, 2, 3.00);
  assert.equal(total, 35.00);
});

test('calculateSubtotal sums up item totals correctly', () => {
  const items: Partial<CartItem>[] = [
    { itemTotal: 25.50 },
    { itemTotal: 12.00 },
    { itemTotal: 8.75 },
  ];
  const subtotal = calculateSubtotal(items as CartItem[]);
  assert.equal(subtotal, 46.25);
});

test('calculateTax computes 8.25% sales tax accurately', () => {
  const tax = calculateTax(100);
  assert.equal(tax, 8.25);

  const tax2 = calculateTax(45.50);
  assert.equal(tax2, 3.75); // 45.5 * 0.0825 = 3.75375 -> 3.75
});

test('calculateTip computes percentage tip properly', () => {
  assert.equal(calculateTip(100, 18), 18.00);
  assert.equal(calculateTip(50, 20), 10.00);
  assert.equal(calculateTip(50, 0), 0);
});

test('calculateOrderTotal applies subtotal, tax, tip and discount', () => {
  const total = calculateOrderTotal(50, 4.13, 10, 5);
  assert.equal(total, 59.13);

  // Does not go below 0
  const zeroTotal = calculateOrderTotal(10, 1, 0, 50);
  assert.equal(zeroTotal, 0);
});

test('splitBill divides total evenly and reports remainder cents', () => {
  const split1 = splitBill(60.00, 3);
  assert.equal(split1.perPerson, 20.00);
  assert.equal(split1.remainder, 0);

  const split2 = splitBill(100.00, 3);
  assert.equal(split2.perPerson, 33.33);
  assert.equal(split2.remainder, 0.01);

  const solo = splitBill(45.50, 1);
  assert.equal(solo.perPerson, 45.50);
  assert.equal(solo.remainder, 0);
});

test('validateCreditCard detects Visa and Luhn check', () => {
  // Standard test Visa 4111 1111 1111 1111 passes Luhn
  const visaResult = validateCreditCard('4111 1111 1111 1111');
  assert.equal(visaResult.cardType, 'visa');
  assert.equal(visaResult.isValid, true);

  // Corrupted digit fails Luhn
  const invalidVisa = validateCreditCard('4111 1111 1111 1112');
  assert.equal(invalidVisa.isValid, false);
});

test('validateCreditCard detects Mastercard brand', () => {
  // Mastercard starts with 51-55 or 2221-2720
  const mcCheck = validateCreditCard('5500 0000 0000 0004');
  assert.equal(mcCheck.cardType, 'mastercard');
  assert.equal(mcCheck.isValid, true);
});

test('validateCardExpiry checks future months and years', () => {
  assert.equal(validateCardExpiry('12', '29'), true);
  assert.equal(validateCardExpiry('01', '19'), false); // Past
  assert.equal(validateCardExpiry('14', '28'), false); // Invalid month
});

test('validateCVV enforces 3 digits for Visa and 4 digits for Amex', () => {
  assert.equal(validateCVV('123', 'visa'), true);
  assert.equal(validateCVV('12', 'visa'), false);
  assert.equal(validateCVV('1234', 'amex'), true);
  assert.equal(validateCVV('123', 'amex'), false);
});

test('filterMenuItems filters by category, dietary and text search', () => {
  const sampleMenu: MenuItem[] = [
    {
      id: '1',
      name: 'Truffle Wagyu Burger',
      description: 'Brioche bun with aged cheddar',
      price: 24,
      category: 'mains',
      image: '',
      dietary: ['chef-special'],
      prepTimeMinutes: 15,
      isAvailable: true,
    },
    {
      id: '2',
      name: 'Wild Mushroom Risotto',
      description: 'Creamy arborio rice with chanterelles',
      price: 22,
      category: 'mains',
      image: '',
      dietary: ['vegetarian', 'gluten-free'],
      prepTimeMinutes: 20,
      isAvailable: true,
    },
    {
      id: '3',
      name: 'Matcha Tiramisu',
      description: 'Mascarpone cream with ceremonial matcha',
      price: 12,
      category: 'desserts',
      image: '',
      dietary: ['vegetarian'],
      prepTimeMinutes: 5,
      isAvailable: true,
    },
  ];

  // Search by query
  const searchResults = filterMenuItems(sampleMenu, 'risotto');
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].id, '2');

  // Filter by category
  const dessertResults = filterMenuItems(sampleMenu, '', 'desserts');
  assert.equal(dessertResults.length, 1);
  assert.equal(dessertResults[0].name, 'Matcha Tiramisu');

  // Filter by dietary
  const gfResults = filterMenuItems(sampleMenu, '', 'all', 'gluten-free');
  assert.equal(gfResults.length, 1);
  assert.equal(gfResults[0].id, '2');
});

test('getNextOrderStatus advances order through standard flow', () => {
  assert.equal(getNextOrderStatus('new'), 'preparing');
  assert.equal(getNextOrderStatus('preparing'), 'ready');
  assert.equal(getNextOrderStatus('ready'), 'served');
  assert.equal(getNextOrderStatus('served'), 'completed');
  assert.equal(getNextOrderStatus('completed'), null);
});

test('formatCurrency outputs formatted Pakistani Rupee string', () => {
  assert.equal(formatCurrency(1150), 'Rs. 1,150');
  assert.equal(formatCurrency(24.5), 'Rs. 24.50');
});
