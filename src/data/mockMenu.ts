import { MenuItem, RestaurantTable, Order, ServiceRequest } from '../types/restaurant.ts';

export const RESTAURANT_INFO = {
  name: 'Mirchi 360 Mirpurkhas',
  shortName: 'Mirchi 360',
  city: 'Mirpurkhas',
  tagline: 'Authentic Desi, Charcoal BBQ & Fast Food • Mirpurkhas',
  address: 'GX76+9HM, Main Ring Road, Mirpurkhas, Sindh, Pakistan',
  phone: '+92 336 3300360',
  hours: 'Open Daily 11:00 AM - 12:00 AM',
  wifi: 'Mirchi360_Guest',
  wifiPass: 'mirchi360mpk',
  currency: 'Rs.',
};

export const MENU_CATEGORIES = [
  { id: 'all', name: 'Full Menu', icon: 'Utensils' },
  { id: 'karahi_handi', name: 'Karahi & Handi', icon: 'Flame' },
  { id: 'bbq', name: 'Charcoal BBQ', icon: 'Beef' },
  { id: 'rolls', name: 'Paratha Rolls', icon: 'Sandwich' },
  { id: 'biryani_rice', name: 'Biryani & Rice', icon: 'CookingPot' },
  { id: 'fast_food', name: 'Burgers & Naan', icon: 'Pizza' },
  { id: 'beverages_desserts', name: 'Drinks & Sweets', icon: 'Coffee' },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // KARAHI & HANDI
  {
    id: 'mir-kar-1',
    name: 'Mirchi 360 Special Chicken Karahi',
    description:
      'Signature wok-tossed chicken simmered in vine-ripened tomatoes, crushed Mirpurkhas green chilies, fresh ginger juliennes, and hand-ground garam masala.',
    price: 1150,
    category: 'karahi_handi',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy', 'chef-special'],
    calories: 780,
    prepTimeMinutes: 22,
    isAvailable: true,
    optionGroups: [
      {
        id: 'portion-size',
        name: 'Portion Size',
        required: true,
        options: [
          { id: 'half-kg', name: 'Half Karahi (500g — Serves 2)', price: 0 },
          { id: 'full-kg', name: 'Full Karahi (1 KG — Serves 4)', price: 1050 },
        ],
      },
      {
        id: 'spice-level',
        name: 'Spice Level',
        required: true,
        options: [
          { id: 'mild', name: 'Mild & Aromatic', price: 0 },
          { id: 'medium', name: 'Traditional Medium', price: 0 },
          { id: 'mirchi-hot', name: 'Mirchi 360 Special Spicy', price: 0 },
        ],
      },
      {
        id: 'karahi-addons',
        name: 'Recommended Add-ons',
        required: false,
        options: [
          { id: 'add-naan', name: '2x Hot Roghni Naan', price: 160 },
          { id: 'add-raita', name: 'Fresh Mint Raita & Salad', price: 120 },
        ],
      },
    ],
  },
  {
    id: 'mir-kar-2',
    name: 'Peshawari Mutton Karahi',
    description:
      'Tender bone-in mutton slow-cooked in pure desi ghee with fresh tomatoes, cracked black pepper, roasted cumin, and green chilies.',
    price: 2150,
    category: 'karahi_handi',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'gluten-free', 'chef-special'],
    calories: 920,
    prepTimeMinutes: 28,
    isAvailable: true,
    optionGroups: [
      {
        id: 'portion-size',
        name: 'Portion Size',
        required: true,
        options: [
          { id: 'half-kg', name: 'Half Karahi (500g)', price: 0 },
          { id: 'full-kg', name: 'Full Karahi (1 KG)', price: 2050 },
        ],
      },
      {
        id: 'cooking-medium',
        name: 'Cooking Style',
        required: true,
        options: [
          { id: 'desi-ghee', name: 'Pure Desi Ghee', price: 150 },
          { id: 'classic-oil', name: 'Classic Cooking Oil', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'mir-kar-3',
    name: 'Chicken Makhni Boneless Handi',
    description:
      'Succulent boneless chicken cubes folded into a rich butter-cream tomato gravy with roasted kasuri methi, served bubbling in a traditional clay handi.',
    price: 1350,
    category: 'karahi_handi',
    image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'chef-special'],
    calories: 840,
    prepTimeMinutes: 20,
    isAvailable: true,
    optionGroups: [
      {
        id: 'handi-size',
        name: 'Handi Portion',
        required: true,
        options: [
          { id: 'half-handi', name: 'Half Handi (Serves 2)', price: 0 },
          { id: 'full-handi', name: 'Full Handi (Serves 4)', price: 1150 },
        ],
      },
      {
        id: 'extras',
        name: 'Rich Toppings',
        required: false,
        options: [
          { id: 'extra-cheese', name: 'Melted Cheese Topping', price: 220 },
          { id: 'garlic-naan', name: '2x Garlic Naan', price: 180 },
        ],
      },
    ],
  },
  {
    id: 'mir-kar-4',
    name: 'Creamy Chicken White Karahi',
    description:
      'Velvety yogurt, fresh dairy cream, crushed white pepper, roasted almonds, and green chilies seared over high flame for a mild royal flavor.',
    price: 1250,
    category: 'karahi_handi',
    image: 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'gluten-free'],
    calories: 810,
    prepTimeMinutes: 22,
    isAvailable: true,
    optionGroups: [
      {
        id: 'portion-size',
        name: 'Portion Size',
        required: true,
        options: [
          { id: 'half-kg', name: 'Half Karahi (500g)', price: 0 },
          { id: 'full-kg', name: 'Full Karahi (1 KG)', price: 1100 },
        ],
      },
    ],
  },

  // CHARCOAL BBQ
  {
    id: 'mir-bbq-1',
    name: 'Smoky Charcoal Chicken Tikka',
    description:
      'Quarter chicken marinated overnight in red chili, hung yogurt, lemon, and Mirchi 360 secret spices, chargrilled over live embers.',
    price: 420,
    category: 'bbq',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy', 'gluten-free'],
    calories: 490,
    prepTimeMinutes: 16,
    isAvailable: true,
    optionGroups: [
      {
        id: 'cut-choice',
        name: 'Choice of Cut',
        required: true,
        options: [
          { id: 'leg-piece', name: 'Juicy Leg Piece', price: 0 },
          { id: 'chest-piece', name: 'Tender Chest Piece', price: 30 },
        ],
      },
      {
        id: 'bbq-side',
        name: 'Add Bread',
        required: false,
        options: [
          { id: 'puri-paratha', name: 'Crispy Puri Paratha', price: 90 },
          { id: 'roghni-naan', name: 'Hot Roghni Naan', price: 80 },
        ],
      },
    ],
  },
  {
    id: 'mir-bbq-2',
    name: 'Chicken Malai Boti',
    description:
      'Melt-in-your-mouth boneless chicken cubes marinated in fresh cream, green cardamom, white pepper, and ginger-garlic, roasted to golden perfection.',
    price: 680,
    category: 'bbq',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'gluten-free', 'chef-special'],
    calories: 560,
    prepTimeMinutes: 15,
    isAvailable: true,
    optionGroups: [
      {
        id: 'serving-size',
        name: 'Serving Size',
        required: true,
        options: [
          { id: 'standard', name: 'Standard Plate (8 pcs)', price: 0 },
          { id: 'large', name: 'Double Plate (16 pcs)', price: 620 },
        ],
      },
    ],
  },
  {
    id: 'mir-bbq-3',
    name: 'Beef Seekh Kabab (4 Skewers)',
    description:
      'Hand-minced spiced beef infused with fresh mint, green chilies, and roasted coriander, grilled sizzling on iron skewers with tamarind chutney.',
    price: 580,
    category: 'bbq',
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy', 'gluten-free'],
    calories: 610,
    prepTimeMinutes: 14,
    isAvailable: true,
  },
  {
    id: 'mir-bbq-4',
    name: 'Mirchi 360 Royal BBQ Platter',
    description:
      'Our grand charcoal feast featuring Chicken Malai Boti, Smoky Tikka, Beef Seekh Kababs, Chicken Reshmi Kabab, Roghni Naan, masala fries, and chutneys.',
    price: 1850,
    category: 'bbq',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'chef-special'],
    calories: 1450,
    prepTimeMinutes: 25,
    isAvailable: true,
    optionGroups: [
      {
        id: 'platter-size',
        name: 'Platter Size',
        required: true,
        options: [
          { id: 'duo-platter', name: 'Couple / Duo Platter (Serves 2-3)', price: 0 },
          { id: 'family-platter', name: 'Family Grand Platter (Serves 5-6)', price: 1450 },
        ],
      },
    ],
  },

  // PARATHA ROLLS
  {
    id: 'mir-rol-1',
    name: 'Chicken Mayo Garlic Roll',
    description:
      'Mirchi 360 Mirpurkhas bestseller — charcoal chicken boti wrapped in a flaky golden paratha with house garlic mayo and crisp pickled onions.',
    price: 320,
    category: 'rolls',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'chef-special'],
    calories: 480,
    prepTimeMinutes: 10,
    isAvailable: true,
    optionGroups: [
      {
        id: 'paratha-type',
        name: 'Wrap Style',
        required: true,
        options: [
          { id: 'puri-paratha', name: 'Flaky Puri Paratha', price: 0 },
          { id: 'whole-wheat', name: 'Light Whole Wheat Chapati', price: 0 },
        ],
      },
      {
        id: 'roll-extras',
        name: 'Extra Flavors',
        required: false,
        options: [
          { id: 'extra-mayo', name: 'Extra Garlic Mayo Dip', price: 50 },
          { id: 'cheese-slice', name: 'Add Melted Cheddar Cheese', price: 80 },
        ],
      },
    ],
  },
  {
    id: 'mir-rol-2',
    name: 'Chicken Bihari Boti Roll',
    description:
      'Melt-soft spiced Bihari chicken strips dressed with tangy imli-mint chutney and sliced red onions in a hot crisp paratha.',
    price: 360,
    category: 'rolls',
    image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy'],
    calories: 510,
    prepTimeMinutes: 11,
    isAvailable: true,
  },
  {
    id: 'mir-rol-3',
    name: 'Mirchi 360 Special Cheese Roll',
    description:
      'Loaded smoky chicken tikka, melted cheddar & mozzarella cheese, jalapeños, and fiery Mirchi 360 signature sauce rolled crisp.',
    price: 410,
    category: 'rolls',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy', 'chef-special'],
    calories: 590,
    prepTimeMinutes: 12,
    isAvailable: true,
  },
  {
    id: 'mir-rol-4',
    name: 'Beef Seekh Kabab Chutney Roll',
    description:
      'Juicy flame-grilled beef seekh kabab rolled with zesty green coriander chutney, chaat masala, and crunchy salad.',
    price: 380,
    category: 'rolls',
    image: 'https://images.unsplash.com/photo-1532636875304-0c89119d9b4d?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy'],
    calories: 540,
    prepTimeMinutes: 11,
    isAvailable: true,
  },

  // BIRYANI & RICE
  {
    id: 'mir-bir-1',
    name: 'Royal Sindhi Chicken Biryani',
    description:
      'Authentic Mirpurkhas-style fragrant basmati rice layered with spicy Sindhi masala chicken, golden potatoes, dried plums, and fried onions. Served with raita.',
    price: 380,
    category: 'biryani_rice',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy', 'chef-special'],
    calories: 720,
    prepTimeMinutes: 10,
    isAvailable: true,
    optionGroups: [
      {
        id: 'biryani-portion',
        name: 'Serving Portion',
        required: true,
        options: [
          { id: 'single-plate', name: 'Single Plate (1 Piece)', price: 0 },
          { id: 'double-plate', name: 'Double Special (2 Pieces)', price: 220 },
        ],
      },
      {
        id: 'biryani-addons',
        name: 'Add-ons',
        required: false,
        options: [
          { id: 'shami-kabab', name: 'Add Crispy Shami Kabab', price: 110 },
          { id: 'extra-raita', name: 'Extra Zeera Raita', price: 70 },
        ],
      },
    ],
  },
  {
    id: 'mir-bir-2',
    name: 'Mutton Dum Biryani',
    description:
      'Slow-steamed long-grain basmati infused with tender bone-in mutton, saffron strands, kewra water, and caramelized onions.',
    price: 650,
    category: 'biryani_rice',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'gluten-free'],
    calories: 820,
    prepTimeMinutes: 12,
    isAvailable: true,
  },
  {
    id: 'mir-bir-3',
    name: 'Chicken Shashlik with Egg Fried Rice',
    description:
      'Wok-seared chicken cubes with capsicum and onions in a tangy sweet-chili tomato glaze served alongside steaming egg fried rice.',
    price: 690,
    category: 'biryani_rice',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal'],
    calories: 740,
    prepTimeMinutes: 16,
    isAvailable: true,
  },

  // BURGERS & NAAN
  {
    id: 'mir-ff-1',
    name: 'Crispy Zinger Burger & Fries',
    description:
      'Golden extra-crunchy spiced chicken thigh fillet with iceberg lettuce, melted cheddar cheese, and Mirchi 360 house burger sauce on a toasted brioche bun.',
    price: 520,
    category: 'fast_food',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'chef-special'],
    calories: 790,
    prepTimeMinutes: 13,
    isAvailable: true,
    optionGroups: [
      {
        id: 'burger-style',
        name: 'Upgrade Your Burger',
        required: false,
        options: [
          { id: 'double-fillet', name: 'Make it Double Zinger', price: 240 },
          { id: 'jalapeno-dip', name: 'Add Jalapeños & Spicy Dip', price: 90 },
        ],
      },
    ],
  },
  {
    id: 'mir-ff-2',
    name: 'Loaded Masala Cheese Fries',
    description:
      'Crisp golden potato fries dusted with house chaat masala, topped with smoky chicken chunks, garlic mayo, and warm cheddar cheese sauce.',
    price: 350,
    category: 'fast_food',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    dietary: ['halal', 'spicy'],
    calories: 620,
    prepTimeMinutes: 9,
    isAvailable: true,
  },
  {
    id: 'mir-ff-3',
    name: 'Roghni & Garlic Naan Basket',
    description:
      'Freshly baked clay-oven tandoori naan brushed with melted butter, roasted sesame seeds, and chopped fresh garlic.',
    price: 180,
    category: 'fast_food',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    dietary: ['vegetarian', 'halal'],
    calories: 410,
    prepTimeMinutes: 7,
    isAvailable: true,
    optionGroups: [
      {
        id: 'naan-mix',
        name: 'Basket Selection (2 pcs)',
        required: true,
        options: [
          { id: 'roghni-2', name: '2x Butter Roghni Naan', price: 0 },
          { id: 'garlic-2', name: '2x Roasted Garlic Naan', price: 40 },
          { id: 'mixed-2', name: '1x Roghni + 1x Garlic Naan', price: 20 },
        ],
      },
    ],
  },

  // DRINKS & SWEETS
  {
    id: 'mir-drk-1',
    name: 'Fresh Mint Margarita',
    description:
      'Ice-blended crushed garden mint, tangy Mirpurkhas lime juice, black salt, and chilled sparkling soda.',
    price: 240,
    category: 'beverages_desserts',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'halal'],
    calories: 130,
    prepTimeMinutes: 5,
    isAvailable: true,
  },
  {
    id: 'mir-drk-2',
    name: 'Chilled Peshawari Kheer',
    description:
      'Slow-simmered velvety rice pudding infused with green cardamom and topped with roasted pistachios, slivered almonds, and khoya.',
    price: 290,
    category: 'beverages_desserts',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
    dietary: ['vegetarian', 'gluten-free', 'halal', 'chef-special'],
    calories: 380,
    prepTimeMinutes: 4,
    isAvailable: true,
  },
  {
    id: 'mir-drk-3',
    name: 'Special Matka Chai (Doodh Patti)',
    description:
      'Rich cardamom-infused Pakistani doodh patti brewed slow in a clay pot and served piping hot.',
    price: 160,
    category: 'beverages_desserts',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80',
    dietary: ['vegetarian', 'gluten-free', 'halal'],
    calories: 150,
    prepTimeMinutes: 6,
    isAvailable: true,
  },
];

export const INITIAL_TABLES: RestaurantTable[] = [
  { id: 't-1', number: '1', name: 'Family Booth 1', capacity: 4, location: 'Main Family Hall', status: 'available' },
  { id: 't-2', number: '2', name: 'Family Booth 2', capacity: 4, location: 'Main Family Hall', status: 'occupied' },
  { id: 't-3', number: '3', name: 'Window Lounge', capacity: 2, location: 'Main Family Hall', status: 'available' },
  { id: 't-4', number: '4', name: 'Mirchi VIP Cabin', capacity: 8, location: 'VIP Family Section', status: 'occupied' },
  { id: 't-5', number: '5', name: 'Charcoal Courtyard 1', capacity: 6, location: 'Open-Air BBQ Lawn', status: 'available' },
  { id: 't-6', number: '6', name: 'Charcoal Courtyard 2', capacity: 4, location: 'Open-Air BBQ Lawn', status: 'reserved' },
  { id: 't-7', number: '7', name: 'Rooftop 360 Table', capacity: 6, location: 'Rooftop Terrace', status: 'occupied' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-360-101',
    orderNumber: '#M360-8832',
    tableNumber: '4',
    customerName: 'Bilal Ahmed',
    items: [
      {
        cartItemId: 'ci-360-101-1',
        menuItem: INITIAL_MENU_ITEMS[0], // Mirchi 360 Special Chicken Karahi
        quantity: 1,
        selectedOptions: [
          {
            groupId: 'portion-size',
            groupName: 'Portion Size',
            selectedItems: [{ id: 'full-kg', name: 'Full Karahi (1 KG — Serves 4)', price: 1050 }],
          },
          {
            groupId: 'spice-level',
            groupName: 'Spice Level',
            selectedItems: [{ id: 'mirchi-hot', name: 'Mirchi 360 Special Spicy', price: 0 }],
          },
        ],
        specialInstructions: 'Extra ginger & green chilies on top',
        itemTotal: 2200,
      },
      {
        cartItemId: 'ci-360-101-2',
        menuItem: INITIAL_MENU_ITEMS[17], // Roghni & Garlic Naan Basket
        quantity: 2,
        selectedOptions: [
          {
            groupId: 'naan-mix',
            groupName: 'Basket Selection (2 pcs)',
            selectedItems: [{ id: 'garlic-2', name: '2x Roasted Garlic Naan', price: 40 }],
          },
        ],
        itemTotal: 440,
      },
      {
        cartItemId: 'ci-360-101-3',
        menuItem: INITIAL_MENU_ITEMS[18], // Fresh Mint Margarita
        quantity: 3,
        selectedOptions: [],
        itemTotal: 720,
      },
    ],
    subtotal: 3360,
    tax: 277.2,
    tip: 336,
    tipPercentage: 10,
    discount: 0,
    total: 3973.2,
    splitCount: 1,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    transactionId: 'txn_m360_98a7f1',
    status: 'preparing',
    createdAt: Date.now() - 1000 * 60 * 11,
    updatedAt: Date.now() - 1000 * 60 * 8,
    estimatedMinutes: 22,
    customerNotes: 'Family dinner — serve naan piping hot with karahi',
  },
  {
    id: 'ord-360-102',
    orderNumber: '#M360-6214',
    tableNumber: '2',
    customerName: 'Ayesha Siddiqui',
    items: [
      {
        cartItemId: 'ci-360-102-1',
        menuItem: INITIAL_MENU_ITEMS[7], // Mirchi 360 Royal BBQ Platter
        quantity: 1,
        selectedOptions: [
          {
            groupId: 'platter-size',
            groupName: 'Platter Size',
            selectedItems: [{ id: 'duo-platter', name: 'Couple / Duo Platter (Serves 2-3)', price: 0 }],
          },
        ],
        itemTotal: 1850,
      },
      {
        cartItemId: 'ci-360-102-2',
        menuItem: INITIAL_MENU_ITEMS[12], // Royal Sindhi Chicken Biryani
        quantity: 2,
        selectedOptions: [],
        itemTotal: 760,
      },
    ],
    subtotal: 2610,
    tax: 215.33,
    tip: 261,
    tipPercentage: 10,
    discount: 0,
    total: 3086.33,
    splitCount: 2,
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    transactionId: 'txn_m360_41f2a9',
    status: 'ready',
    createdAt: Date.now() - 1000 * 60 * 18,
    updatedAt: Date.now() - 1000 * 60 * 2,
    estimatedMinutes: 18,
  },
  {
    id: 'ord-360-103',
    orderNumber: '#M360-4491',
    tableNumber: '7',
    customerName: 'Zainab Talpur',
    items: [
      {
        cartItemId: 'ci-360-103-1',
        menuItem: INITIAL_MENU_ITEMS[8], // Chicken Mayo Garlic Roll
        quantity: 2,
        selectedOptions: [],
        itemTotal: 640,
      },
      {
        cartItemId: 'ci-360-103-2',
        menuItem: INITIAL_MENU_ITEMS[15], // Crispy Zinger Burger & Fries
        quantity: 1,
        selectedOptions: [],
        itemTotal: 520,
      },
      {
        cartItemId: 'ci-360-103-3',
        menuItem: INITIAL_MENU_ITEMS[20], // Special Matka Chai
        quantity: 2,
        selectedOptions: [],
        itemTotal: 320,
      },
    ],
    subtotal: 1480,
    tax: 122.1,
    tip: 148,
    tipPercentage: 10,
    discount: 0,
    total: 1750.1,
    splitCount: 1,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    transactionId: 'txn_m360_8291c3',
    status: 'new',
    createdAt: Date.now() - 1000 * 60 * 2,
    updatedAt: Date.now() - 1000 * 60 * 2,
    estimatedMinutes: 14,
  },
];

export const INITIAL_SERVICE_REQUESTS: ServiceRequest[] = [
  {
    id: 'req-360-1',
    tableNumber: '4',
    type: 'water',
    status: 'pending',
    note: '2 chilled mineral water bottles & extra mint raita',
    createdAt: Date.now() - 1000 * 60 * 4,
  },
  {
    id: 'req-360-2',
    tableNumber: '2',
    type: 'cutlery',
    status: 'attending',
    note: 'Extra serving spoons and fresh tissue box',
    createdAt: Date.now() - 1000 * 60 * 9,
  },
];
