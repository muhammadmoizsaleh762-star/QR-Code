import { pgTable, text, integer, numeric, boolean, timestamp, jsonb, serial } from 'drizzle-orm/pg-core';

// 1. Users table (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: text('role').notNull().default('customer'), // 'admin' | 'staff' | 'customer'
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Restaurant Tables / Dining Stations
export const tables = pgTable('tables', {
  id: text('id').primaryKey(),
  number: text('number').notNull().unique(),
  name: text('name').notNull(),
  capacity: integer('capacity').notNull().default(4),
  location: text('location').notNull().default('Dining Room'),
  status: text('status').notNull().default('available'), // 'available' | 'occupied' | 'reserved'
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Digital Menu Items
export const menuItems = pgTable('menu_items', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  category: text('category').notNull(),
  image: text('image').notNull(),
  dietary: jsonb('dietary').default([]),
  calories: integer('calories'),
  prepTimeMinutes: integer('prep_time_minutes').default(12),
  isAvailable: boolean('is_available').notNull().default(true),
  optionGroups: jsonb('option_groups').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Restaurant Orders
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull(),
  tableNumber: text('table_number').notNull(),
  customerName: text('customer_name').notNull(),
  items: jsonb('items').notNull(),
  subtotal: numeric('subtotal', { precision: 10, scale: 2 }).notNull(),
  tax: numeric('tax', { precision: 10, scale: 2 }).notNull(),
  tip: numeric('tip', { precision: 10, scale: 2 }).notNull().default('0'),
  tipPercentage: integer('tip_percentage').default(0),
  discount: numeric('discount', { precision: 10, scale: 2 }).default('0'),
  total: numeric('total', { precision: 10, scale: 2 }).notNull(),
  splitCount: integer('split_count').default(1),
  paymentMethod: text('payment_method').notNull().default('card'),
  paymentStatus: text('payment_status').notNull().default('paid'),
  transactionId: text('transaction_id'),
  status: text('status').notNull().default('new'), // 'new' | 'preparing' | 'ready' | 'served' | 'cancelled'
  customerNotes: text('customer_notes'),
  estimatedMinutes: integer('estimated_minutes').default(15),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 5. Live Service Requests (Staff Call / Refills)
export const serviceRequests = pgTable('service_requests', {
  id: text('id').primaryKey(),
  tableNumber: text('table_number').notNull(),
  type: text('type').notNull(), // 'water' | 'waiter' | 'bill' | 'cutlery' | 'custom'
  status: text('status').notNull().default('pending'), // 'pending' | 'resolved'
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow(),
});
