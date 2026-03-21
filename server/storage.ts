import { eq } from "drizzle-orm";
import { db } from "./db";
import { 
  menuItems, 
  packages, 
  upgrades, 
  beverages, 
  elevatedTreats,
  orders,
  type MenuItem,
  type InsertMenuItem,
  type Package,
  type InsertPackage,
  type Upgrade,
  type InsertUpgrade,
  type Beverage,
  type InsertBeverage,
  type ElevatedTreat,
  type InsertElevatedTreat,
  type Order,
  type InsertOrder,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Generate order number
function generateOrderNumber(): string {
  const prefix = "CBM";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export interface IStorage {
  // Menu Items
  getMenuItems(menuType?: string): Promise<MenuItem[]>;
  getMenuItemById(id: string): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  
  // Packages
  getPackages(menuType?: string): Promise<Package[]>;
  getPackageById(id: string): Promise<Package | undefined>;
  createPackage(pkg: InsertPackage): Promise<Package>;
  
  // Upgrades
  getUpgrades(menuType?: string): Promise<Upgrade[]>;
  getUpgradeById(id: string): Promise<Upgrade | undefined>;
  createUpgrade(upgrade: InsertUpgrade): Promise<Upgrade>;
  
  // Beverages
  getBeverages(menuType?: string): Promise<Beverage[]>;
  getBeverageById(id: string): Promise<Beverage | undefined>;
  createBeverage(beverage: InsertBeverage): Promise<Beverage>;
  
  // Elevated Treats
  getElevatedTreats(): Promise<ElevatedTreat[]>;
  getElevatedTreatById(id: string): Promise<ElevatedTreat | undefined>;
  createElevatedTreat(treat: InsertElevatedTreat): Promise<ElevatedTreat>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  getOrders(): Promise<Order[]>;
  updateOrderPaymentStatus(id: string, status: string, paymentIntentId?: string): Promise<Order | undefined>;
  updateOrderConfirmationStatus(id: string, status: string): Promise<Order | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Menu Items
  async getMenuItems(menuType?: string): Promise<MenuItem[]> {
    if (menuType) {
      return db.select().from(menuItems).where(eq(menuItems.menuType, menuType));
    }
    return db.select().from(menuItems);
  }

  async getMenuItemById(id: string): Promise<MenuItem | undefined> {
    const result = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return result[0];
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const result = await db.insert(menuItems).values(item).returning();
    return result[0];
  }

  // Packages
  async getPackages(menuType?: string): Promise<Package[]> {
    if (menuType) {
      return db.select().from(packages).where(eq(packages.menuType, menuType));
    }
    return db.select().from(packages);
  }

  async getPackageById(id: string): Promise<Package | undefined> {
    const result = await db.select().from(packages).where(eq(packages.id, id));
    return result[0];
  }

  async createPackage(pkg: InsertPackage): Promise<Package> {
    const result = await db.insert(packages).values(pkg).returning();
    return result[0];
  }

  // Upgrades
  async getUpgrades(menuType?: string): Promise<Upgrade[]> {
    if (menuType) {
      return db.select().from(upgrades).where(eq(upgrades.menuType, menuType));
    }
    return db.select().from(upgrades);
  }

  async getUpgradeById(id: string): Promise<Upgrade | undefined> {
    const result = await db.select().from(upgrades).where(eq(upgrades.id, id));
    return result[0];
  }

  async createUpgrade(upgrade: InsertUpgrade): Promise<Upgrade> {
    const result = await db.insert(upgrades).values(upgrade).returning();
    return result[0];
  }

  // Beverages
  async getBeverages(menuType?: string): Promise<Beverage[]> {
    if (menuType) {
      return db.select().from(beverages).where(eq(beverages.menuType, menuType));
    }
    return db.select().from(beverages);
  }

  async getBeverageById(id: string): Promise<Beverage | undefined> {
    const result = await db.select().from(beverages).where(eq(beverages.id, id));
    return result[0];
  }

  async createBeverage(beverage: InsertBeverage): Promise<Beverage> {
    const result = await db.insert(beverages).values(beverage).returning();
    return result[0];
  }

  // Elevated Treats
  async getElevatedTreats(): Promise<ElevatedTreat[]> {
    return db.select().from(elevatedTreats);
  }

  async getElevatedTreatById(id: string): Promise<ElevatedTreat | undefined> {
    const result = await db.select().from(elevatedTreats).where(eq(elevatedTreats.id, id));
    return result[0];
  }

  async createElevatedTreat(treat: InsertElevatedTreat): Promise<ElevatedTreat> {
    const result = await db.insert(elevatedTreats).values(treat).returning();
    return result[0];
  }

  // Orders
  async createOrder(order: InsertOrder): Promise<Order> {
    const orderWithNumber = {
      ...order,
      orderNumber: generateOrderNumber(),
    };
    const result = await db.insert(orders).values(orderWithNumber).returning();
    return result[0];
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const result = await db.select().from(orders).where(eq(orders.id, id));
    return result[0];
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const result = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    return result[0];
  }

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders);
  }

  async updateOrderPaymentStatus(id: string, status: string, paymentIntentId?: string): Promise<Order | undefined> {
    const updateData: Partial<Order> = { paymentStatus: status };
    if (paymentIntentId) {
      updateData.stripePaymentIntentId = paymentIntentId;
    }
    const result = await db.update(orders).set(updateData).where(eq(orders.id, id)).returning();
    return result[0];
  }

  async updateOrderConfirmationStatus(id: string, status: string): Promise<Order | undefined> {
    const result = await db.update(orders).set({
      confirmationStatus: status,
      confirmedAt: status === "confirmed" ? new Date() : null,
    }).where(eq(orders.id, id)).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
