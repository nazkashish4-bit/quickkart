export const categories = [
  { id: 'fruits-vegetables', name: 'Fruits & Vegetables', icon: '🥦' },
  { id: 'dairy-breakfast', name: 'Dairy & Breakfast', icon: '🥛' },
  { id: 'snacks', name: 'Snacks & Munchies', icon: '🍿' },
  { id: 'drinks', name: 'Cold Drinks & Juices', icon: '🥤' },
  { id: 'instant-food', name: 'Instant Food', icon: '🍜' },
  { id: 'personal-care', name: 'Personal Care', icon: '🧴' },
  { id: 'household', name: 'Household Essentials', icon: '🧽' },
];

export const products = [
  // Fruits & Vegetables
  { id: 1, name: 'Fresh Bananas', category: 'fruits-vegetables', price: 48, mrp: 60, discount: 20, unit: '1 kg', image: 'banana' },
  { id: 2, name: 'Red Apples', category: 'fruits-vegetables', price: 180, mrp: 220, discount: 18, unit: '1 kg', image: 'apple' },
  { id: 3, name: 'Fresh Oranges', category: 'fruits-vegetables', price: 90, mrp: 110, discount: 18, unit: '1 kg', image: 'orange' },
  { id: 4, name: 'Tomatoes', category: 'fruits-vegetables', price: 35, mrp: 45, discount: 22, unit: '500 g', image: 'tomato' },
  { id: 5, name: 'Onions', category: 'fruits-vegetables', price: 40, mrp: 50, discount: 20, unit: '1 kg', image: 'onion' },
  { id: 6, name: 'Potatoes', category: 'fruits-vegetables', price: 30, mrp: 38, discount: 21, unit: '1 kg', image: 'potato' },
  
  // Dairy & Breakfast
  { id: 7, name: 'Full Cream Milk', category: 'dairy-breakfast', price: 58, mrp: 62, discount: 6, unit: '1 L', image: 'milk' },
  { id: 8, name: 'Amul Butter', category: 'dairy-breakfast', price: 52, mrp: 58, discount: 10, unit: '100 g', image: 'butter' },
  { id: 9, name: 'Cheddar Cheese Slices', category: 'dairy-breakfast', price: 125, mrp: 145, discount: 14, unit: '200 g', image: 'cheese' },
  { id: 10, name: 'Greek Yogurt', category: 'dairy-breakfast', price: 85, mrp: 95, discount: 11, unit: '400 g', image: 'yogurt' },
  { id: 11, name: 'Farm Fresh Eggs', category: 'dairy-breakfast', price: 72, mrp: 84, discount: 14, unit: '12 pcs', image: 'eggs' },
  { id: 12, name: 'Corn Flakes', category: 'dairy-breakfast', price: 185, mrp: 210, discount: 12, unit: '475 g', image: 'cornflakes' },
  
  // Snacks & Munchies
  { id: 13, name: 'Lays Classic Salted', category: 'snacks', price: 20, mrp: 20, discount: 0, unit: '52 g', image: 'lays' },
  { id: 14, name: 'Kurkure Masala Munch', category: 'snacks', price: 20, mrp: 20, discount: 0, unit: '55 g', image: 'kurkure' },
  { id: 15, name: 'Bingo! Mad Angles', category: 'snacks', price: 30, mrp: 35, discount: 14, unit: '66 g', image: 'bingo' },
  { id: 16, name: 'Haldiram Aloo Bhujia', category: 'snacks', price: 45, mrp: 52, discount: 13, unit: '200 g', image: 'bhujia' },
  { id: 17, name: 'Britannia Good Day', category: 'snacks', price: 35, mrp: 40, discount: 12, unit: '120 g', image: 'goodday' },
  { id: 18, name: 'Parle-G Biscuits', category: 'snacks', price: 25, mrp: 25, discount: 0, unit: '130 g', image: 'parleg' },
  
  // Cold Drinks & Juices
  { id: 19, name: 'Coca Cola', category: 'drinks', price: 40, mrp: 40, discount: 0, unit: '750 ml', image: 'coke' },
  { id: 20, name: 'Pepsi', category: 'drinks', price: 40, mrp: 40, discount: 0, unit: '750 ml', image: 'pepsi' },
  { id: 21, name: 'Real Mixed Fruit Juice', category: 'drinks', price: 95, mrp: 110, discount: 14, unit: '1 L', image: 'realjuice' },
  { id: 22, name: 'Tropicana Orange Juice', category: 'drinks', price: 85, mrp: 95, discount: 11, unit: '1 L', image: 'tropicana' },
  { id: 23, name: 'Sprite', category: 'drinks', price: 40, mrp: 40, discount: 0, unit: '750 ml', image: 'sprite' },
  { id: 24, name: 'Appy Fizz', category: 'drinks', price: 35, mrp: 40, discount: 12, unit: '500 ml', image: 'appy' },
  
  // Instant Food
  { id: 25, name: 'Maggi 2-Min Noodles', category: 'instant-food', price: 14, mrp: 14, discount: 0, unit: '70 g', image: 'maggi' },
  { id: 26, name: 'Top Ramen Curry', category: 'instant-food', price: 14, mrp: 14, discount: 0, unit: '70 g', image: 'topramen' },
  { id: 27, name: 'Knorr Hot & Sour Soup', category: 'instant-food', price: 25, mrp: 28, discount: 11, unit: '45 g', image: 'knorr' },
  { id: 28, name: 'MTR Ready-to-Eat Paneer', category: 'instant-food', price: 145, mrp: 165, discount: 12, unit: '300 g', image: 'mtr' },
  { id: 29, name: 'ITC Aashirvaad Atta', category: 'instant-food', price: 290, mrp: 320, discount: 9, unit: '5 kg', image: 'atta' },
  { id: 30, name: 'India Gate Basmati Rice', category: 'instant-food', price: 485, mrp: 550, discount: 12, unit: '5 kg', image: 'rice' },
  
  // Personal Care
  { id: 31, name: 'Colgate Toothpaste', category: 'personal-care', price: 95, mrp: 110, discount: 14, unit: '200 g', image: 'colgate' },
  { id: 32, name: 'Dove Soap', category: 'personal-care', price: 125, mrp: 145, discount: 14, unit: '4 pcs', image: 'dove' },
  { id: 33, name: 'Nivea Body Lotion', category: 'personal-care', price: 185, mrp: 210, discount: 12, unit: '400 ml', image: 'nivea' },
  { id: 34, name: 'Gillette Razor', category: 'personal-care', price: 245, mrp: 280, discount: 13, unit: '1 pc', image: 'gillette' },
  { id: 35, name: 'Head & Shoulders', category: 'personal-care', price: 345, mrp: 399, discount: 14, unit: '340 ml', image: 'hands' },
  { id: 36, name: 'Pampers Diapers', category: 'personal-care', price: 499, mrp: 579, discount: 14, unit: '44 pcs', image: 'pampers' },
  
  // Household Essentials
  { id: 37, name: 'Surf Excel Matic', category: 'household', price: 385, mrp: 450, discount: 14, unit: '2 kg', image: 'surf' },
  { id: 38, name: 'Vim Dishwash Bar', category: 'household', price: 25, mrp: 28, discount: 11, unit: '250 g', image: 'vim' },
  { id: 39, name: 'Lizol Floor Cleaner', category: 'household', price: 165, mrp: 195, discount: 15, unit: '975 ml', image: 'lizol' },
  { id: 40, name: 'Harpic Toilet Cleaner', category: 'household', price: 135, mrp: 155, discount: 13, unit: '500 ml', image: 'harpic' },
  { id: 41, name: 'Scotch-Brite Scrub', category: 'household', price: 45, mrp: 52, discount: 13, unit: '3 pcs', image: 'scotchbrite' },
  { id: 42, name: 'Goodknight Liquid', category: 'household', price: 85, mrp: 99, discount: 14, unit: '45 ml', image: 'goodknight' },
];
