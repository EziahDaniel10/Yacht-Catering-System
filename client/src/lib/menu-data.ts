// Menu data extracted from Chef B Meals PDF menus
// This serves as the source of truth for all menu items and packages

export interface MenuItemData {
  name: string;
  description: string;
  category: string;
  menuType: "brunch" | "dinner";
}

export interface PackageData {
  name: string;
  menuType: "brunch" | "dinner";
  pricePerPerson: number;
  description: string;
  limits: {
    small_bites?: number;
    proteins?: number;
    sides?: number;
    sweets?: number;
    desserts?: number;
  };
}

export interface UpgradeData {
  name: string;
  menuType: "brunch" | "dinner";
  pricePerPerson: number;
  description: string;
  items: string[];
}

export interface BeverageData {
  name: string;
  menuType: "brunch" | "dinner";
  price: number;
  unit: string;
}

export interface ElevatedTreatData {
  name: string;
  description: string;
  pricePerItem: number;
}

// BRUNCH MENU ITEMS
export const brunchMenuItems: MenuItemData[] = [
  // Small Bites & Starters
  { name: "Mini Crab Salad Brioche Sliders", description: "Jumbo lump crab, lemon aioli, chives", category: "small_bites", menuType: "brunch" },
  { name: "Smoked Salmon Crostini", description: "Herb cream cheese, cucumber, capers", category: "small_bites", menuType: "brunch" },
  { name: "Truffle Deviled Eggs", description: "Truffle oil, chives", category: "small_bites", menuType: "brunch" },
  { name: "Spinach & Artichoke Stuffed Mushrooms", description: "Herbed panko, shaved Parmesan", category: "small_bites", menuType: "brunch" },
  
  // Brunch Proteins
  { name: "Lemon Herb-Grilled Chicken", description: "Citrus-marinated, tender and juicy", category: "proteins", menuType: "brunch" },
  { name: "Blackened Salmon", description: "Mild spice, Creole remoulade", category: "proteins", menuType: "brunch" },
  { name: "Brown Sugar Glazed Bacon", description: "Thick-cut, lightly crisped", category: "proteins", menuType: "brunch" },
  { name: "Chicken Sausage Links", description: "Herb-forward, lightly grilled", category: "proteins", menuType: "brunch" },
  
  // Brunch Sides
  { name: "Cheesy Southern Grits", description: "Stone-ground, creamy finish", category: "sides", menuType: "brunch" },
  { name: "Roasted Breakfast Potatoes", description: "Herb oil, sea salt", category: "sides", menuType: "brunch" },
  { name: "Fresh Fruit Salad", description: "Seasonal fruit, mint syrup", category: "sides", menuType: "brunch" },
  { name: "Greek Chopped Salad", description: "Cucumber, tomato, olives, feta", category: "sides", menuType: "brunch" },
  
  // Sweet Finishes
  { name: "Chocolate-Dipped Strawberries", description: "Fresh strawberries dipped in rich chocolate", category: "sweets", menuType: "brunch" },
  { name: "Vanilla Bean Cheesecake Cups", description: "Assorted toppings", category: "sweets", menuType: "brunch" },
  { name: "Fresh-Baked Chocolate Chip Cookies", description: "Warm, homemade cookies", category: "sweets", menuType: "brunch" },
];

// DINNER MENU ITEMS
export const dinnerMenuItems: MenuItemData[] = [
  // Small Bites
  { name: "Mini Crab Salad Brioche Sliders", description: "Lemon aioli, chives", category: "small_bites", menuType: "dinner" },
  { name: "Steakhouse Beef Crostini", description: "Boursin, pickled onion, balsamic glaze", category: "small_bites", menuType: "dinner" },
  { name: "Waldorf Chicken Salad Sliders", description: "Apple, grape, cashew, dill", category: "small_bites", menuType: "dinner" },
  { name: "Spanish Beef Empanadas", description: "Cilantro cream, salsa verde", category: "small_bites", menuType: "dinner" },
  { name: "Truffle Deviled Eggs", description: "Truffle oil, chives", category: "small_bites", menuType: "dinner" },
  { name: "Brie & Fig Crostini", description: "Honey drizzle, toasted seeds", category: "small_bites", menuType: "dinner" },
  
  // Chef-Curated Proteins
  { name: "Jerk Chicken Wings", description: "Roasted pineapple salsa", category: "proteins", menuType: "dinner" },
  { name: "Lemon Herb-Grilled Chicken", description: "Tzatziki", category: "proteins", menuType: "dinner" },
  { name: "Coconut Curry Shrimp", description: "Dairy-free coconut curry", category: "proteins", menuType: "dinner" },
  { name: "Chimichurri Wagyu Meatballs", description: "Herb-forward finish", category: "proteins", menuType: "dinner" },
  { name: "Blackened Salmon", description: "Creole remoulade", category: "proteins", menuType: "dinner" },
  
  // Seasonal Sides
  { name: "Roasted Sweet Potato & Farro Salad", description: "Cranberry, pecan, maple vinaigrette", category: "sides", menuType: "dinner" },
  { name: "Grilled Seasonal Vegetables", description: "Lemon, olive oil, chili", category: "sides", menuType: "dinner" },
  { name: "Creamy Truffle Mac & Cheese", description: "Three-cheese blend", category: "sides", menuType: "dinner" },
  { name: "Watermelon, Cucumber & Feta Salad", description: "Mint, citrus, balsamic", category: "sides", menuType: "dinner" },
  { name: "Coconut Jasmine Rice", description: "Fragrant coconut-infused rice", category: "sides", menuType: "dinner" },
  { name: "Southern Potato Salad", description: "Classic Southern style", category: "sides", menuType: "dinner" },
  
  // Desserts (implied from package inclusions)
  { name: "Chocolate-Dipped Strawberries", description: "Fresh strawberries dipped in rich chocolate", category: "desserts", menuType: "dinner" },
  { name: "Vanilla Bean Cheesecake Cups", description: "Assorted toppings", category: "desserts", menuType: "dinner" },
  { name: "Fresh-Baked Chocolate Chip Cookies", description: "Warm, homemade cookies", category: "desserts", menuType: "dinner" },
];

// BRUNCH PACKAGES
export const brunchPackages: PackageData[] = [
  {
    name: "Classic Yacht Brunch",
    menuType: "brunch",
    pricePerPerson: 60,
    description: "Perfect for intimate gatherings. Includes 1 Protein, 2 Sides, 1 Starter, 1 Sweet",
    limits: { proteins: 1, sides: 2, small_bites: 1, sweets: 1 }
  },
  {
    name: "Signature Yacht Brunch",
    menuType: "brunch",
    pricePerPerson: 80,
    description: "Elevated experience. Includes 2 Proteins, 2 Sides, 2 Starters, 2 Sweets",
    limits: { proteins: 2, sides: 2, small_bites: 2, sweets: 2 }
  },
  {
    name: "Ultra-Luxe Yacht Brunch",
    menuType: "brunch",
    pricePerPerson: 100,
    description: "The ultimate indulgence. Includes 3 Proteins, 3 Sides, 3 Starters, 2 Sweets",
    limits: { proteins: 3, sides: 3, small_bites: 3, sweets: 2 }
  },
];

// DINNER PACKAGES
export const dinnerPackages: PackageData[] = [
  {
    name: "Small Bites Cocktail Service",
    menuType: "dinner",
    pricePerPerson: 45,
    description: "Perfect for cocktail cruises and sunset sails. Choose any 3 Small Bites",
    limits: { small_bites: 3 }
  },
  {
    name: "The Coastal Buffet",
    menuType: "dinner",
    pricePerPerson: 65,
    description: "Balanced selection. Includes 1 Protein, 2 Sides, 1 Small Bite, 1 Dessert",
    limits: { proteins: 1, sides: 2, small_bites: 1, desserts: 1 }
  },
  {
    name: "The Signature Yacht Buffet",
    menuType: "dinner",
    pricePerPerson: 85,
    description: "Premium experience. Includes 2 Proteins, 2 Sides, 2 Small Bites, 2 Desserts",
    limits: { proteins: 2, sides: 2, small_bites: 2, desserts: 2 }
  },
  {
    name: "The Ultra-Luxe Yacht Experience",
    menuType: "dinner",
    pricePerPerson: 110,
    description: "The complete luxury experience. Includes 3 Proteins, 3 Sides, 3 Small Bites, 2 Desserts",
    limits: { proteins: 3, sides: 3, small_bites: 3, desserts: 2 }
  },
];

// SEAFOOD UPGRADES
export const seafoodUpgrades: UpgradeData[] = [
  {
    name: "Seafood Brunch Upgrade",
    menuType: "brunch",
    pricePerPerson: 22,
    description: "Elevate your brunch with premium seafood selections",
    items: [
      "Old Bay Poached Shrimp – Lemon cocktail sauce",
      "Smoked Salmon Display – Herb cream cheese, capers, cucumber",
      "Crab & Corn Salad Cups – Light citrus dressing"
    ]
  },
  {
    name: "Seafood Upgrade",
    menuType: "dinner",
    pricePerPerson: 28,
    description: "Premium seafood additions for your dinner service",
    items: [
      "Old Bay Poached Shrimp – Lemon cocktail sauce",
      "Smoked Salmon Display – Herb cream cheese, capers, cucumber",
      "Crab & Corn Salad Cups – Light citrus dressing"
    ]
  },
];

// BEVERAGES (Brunch only based on PDF)
export const beverages: BeverageData[] = [
  { name: "Prosecco", menuType: "brunch", price: 55, unit: "bottle" },
  { name: "Champagne", menuType: "brunch", price: 85, unit: "bottle" },
  { name: "Sauvignon Blanc", menuType: "brunch", price: 60, unit: "bottle" },
  { name: "Chardonnay", menuType: "brunch", price: 65, unit: "bottle" },
  { name: "Chef B Rum Punch", menuType: "brunch", price: 65, unit: "pitcher" },
  { name: "Classic Mimosa", menuType: "brunch", price: 60, unit: "pitcher" },
];

// ELEVATED TREATS (Add-ons with per-item pricing)
export const elevatedTreats: ElevatedTreatData[] = [
  { name: "Chocolate Chip Cookie", description: "Fresh-baked, gooey chocolate chip cookie", pricePerItem: 30 },
  { name: "Fruity Pebble Rice Krispy Treat", description: "Colorful and nostalgic cereal treat", pricePerItem: 30 },
  { name: "Coco Krispy Treat", description: "Chocolate-infused rice krispy treat", pricePerItem: 30 },
  { name: "Double Chocolate Brownies", description: "Rich, fudgy double chocolate brownies", pricePerItem: 40 },
  { name: "Gummies", description: "Assorted gummy candies", pricePerItem: 30 },
];

// Helper to get category display name
export function getCategoryDisplayName(category: string): string {
  const names: Record<string, string> = {
    small_bites: "Small Bites & Starters",
    proteins: "Proteins",
    sides: "Sides",
    sweets: "Sweet Finishes",
    desserts: "Desserts",
  };
  return names[category] || category;
}

// Helper to get limit key for a category
export function getLimitKeyForCategory(category: string): string {
  return category;
}
