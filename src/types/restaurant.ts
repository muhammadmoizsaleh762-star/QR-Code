export type DietaryTag = 'vegetarian' | 'vegan' | 'gluten-free' | 'halal' | 'spicy' | 'chef-special';

export interface MenuOptionItem {
  id: string;
  name: string;
  price: number;
}

export interface MenuOptionGroup {
  id: string;
  name: string;
  required: boolean;
  maxSelect?: number;
  options: MenuOptionItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  dietary: DietaryTag[];
  calories?: number;
  prepTimeMinutes: number;
  isAvailable: boolean;
  optionGroups?: MenuOptionGroup[];
}

export interface SelectedOption {
  groupId: string;
  groupName: string;
  selectedItems: MenuOptionItem[];
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  itemTotal: number;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';

export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay' | 'cash';
export type PaymentStatus = 'paid' | 'pending' | 'failed';

export interface Order {
  id: string;
  orderNumber: string;
  tableNumber: string;
  customerName?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  tip: number;
  tipPercentage: number;
  discount: number;
  total: number;
  splitCount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  estimatedMinutes: number;
  customerNotes?: string;
}

export type ServiceRequestType = 'waiter' | 'water' | 'bill' | 'cutlery' | 'clean' | 'custom';
export type ServiceRequestStatus = 'pending' | 'attending' | 'resolved';

export interface ServiceRequest {
  id: string;
  tableNumber: string;
  type: ServiceRequestType;
  status: ServiceRequestStatus;
  note?: string;
  createdAt: number;
}

export interface RestaurantTable {
  id: string;
  number: string;
  name: string;
  capacity: number;
  location: string;
  status: 'available' | 'occupied' | 'reserved';
  currentOrderId?: string;
}
