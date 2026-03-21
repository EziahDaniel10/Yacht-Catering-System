import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Menu Categories
export type MenuCategory = 
  | "small_bites" 
  | "brunch_proteins" 
  | "brunch_sides" 
  | "sweet_finishes"
  | "dinner_small_bites"
  | "dinner_proteins"
  | "dinner_sides"
  | "desserts";

export type MenuType = "brunch" | "dinner";

// Elevated Treats Table (add-ons with per-item pricing)
export const elevatedTreats = pgTable("elevated_treats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  pricePerItem: decimal("price_per_item", { precision: 10, scale: 2 }).notNull(),
});

export const insertElevatedTreatSchema = createInsertSchema(elevatedTreats).omit({ id: true });
export type InsertElevatedTreat = z.infer<typeof insertElevatedTreatSchema>;
export type ElevatedTreat = typeof elevatedTreats.$inferSelect;

// Package selection limits structure
export interface PackageLimits {
  small_bites?: number;
  proteins?: number;
  sides?: number;
  sweets?: number;
  desserts?: number;
}

// Menu Items Table
export const menuItems = pgTable("menu_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  menuType: text("menu_type").notNull(), // brunch or dinner
  priceModifier: decimal("price_modifier", { precision: 10, scale: 2 }).default("0"),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true });
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect;

// Packages Table
export const packages = pgTable("packages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menuType: text("menu_type").notNull(), // brunch or dinner
  pricePerPerson: decimal("price_per_person", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  limits: jsonb("limits").notNull().$type<PackageLimits>(),
});

export const insertPackageSchema = createInsertSchema(packages).omit({ id: true });
export type InsertPackage = z.infer<typeof insertPackageSchema>;
export type Package = typeof packages.$inferSelect;

// Upgrades Table
export const upgrades = pgTable("upgrades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menuType: text("menu_type").notNull(),
  pricePerPerson: decimal("price_per_person", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  items: jsonb("items").notNull().$type<string[]>(),
});

export const insertUpgradeSchema = createInsertSchema(upgrades).omit({ id: true });
export type InsertUpgrade = z.infer<typeof insertUpgradeSchema>;
export type Upgrade = typeof upgrades.$inferSelect;

// Beverages Table
export const beverages = pgTable("beverages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menuType: text("menu_type").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull(), // "bottle" or "pitcher"
});

export const insertBeverageSchema = createInsertSchema(beverages).omit({ id: true });
export type InsertBeverage = z.infer<typeof insertBeverageSchema>;
export type Beverage = typeof beverages.$inferSelect;

// Orders Table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  
  // Guest Information
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  eventDate: text("event_date").notNull(),
  numberOfGuests: integer("number_of_guests").notNull(),
  notes: text("notes"),
  
  // Package & Selections (packageId is optional for treats-only orders)
  packageId: varchar("package_id"),
  selectedMenuItems: jsonb("selected_menu_items").$type<string[]>(),
  selectedUpgradeId: varchar("selected_upgrade_id"),
  selectedBeverages: jsonb("selected_beverages").$type<{id: string, quantity: number}[]>(),
  selectedElevatedTreats: jsonb("selected_elevated_treats").$type<{id: string, quantity: number}[]>(),
  
  // Order Type (package or treats_only)
  orderType: text("order_type").notNull().default("package"),
  
  // Pricing
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  depositAmount: decimal("deposit_amount", { precision: 10, scale: 2 }).notNull(),
  remainingBalance: decimal("remaining_balance", { precision: 10, scale: 2 }).notNull(),
  
  // Payment Status
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, failed
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  
  // Order Confirmation
  confirmationStatus: text("confirmation_status").notNull().default("pending"),
  confirmedAt: timestamp("confirmed_at"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({ 
  id: true, 
  orderNumber: true,
  createdAt: true 
});
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Validation schemas for forms
export const guestInfoSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  eventDate: z.string().min(1, "Event date is required"),
  numberOfGuests: z.number().min(1, "At least 1 guest required").max(200, "Maximum 200 guests"),
  notes: z.string().optional(),
});

export type GuestInfo = z.infer<typeof guestInfoSchema>;

// Order flow state
export interface OrderState {
  step: number;
  menuType: MenuType | null;
  selectedPackage: Package | null;
  selectedMenuItems: MenuItem[];
  selectedUpgrade: Upgrade | null;
  selectedBeverages: { beverage: Beverage; quantity: number }[];
  selectedElevatedTreats: { treat: ElevatedTreat; quantity: number }[];
  guestInfo: GuestInfo | null;
}

// Keep existing users table for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
