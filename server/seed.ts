import { db } from "./db";
import { menuItems, packages, upgrades, beverages, elevatedTreats } from "@shared/schema";
import { 
  brunchMenuItems, 
  dinnerMenuItems, 
  brunchPackages, 
  dinnerPackages, 
  seafoodUpgrades,
  beverages as beverageData,
  elevatedTreats as elevatedTreatsData
} from "../client/src/lib/menu-data";

export async function seedDatabase() {
  console.log("Checking if database needs seeding...");
  
  // Check if data already exists
  const existingPackages = await db.select().from(packages).limit(1);
  if (existingPackages.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }
  
  console.log("Seeding database with menu data...");
  
  // Seed Brunch Menu Items
  for (const item of brunchMenuItems) {
    await db.insert(menuItems).values({
      name: item.name,
      description: item.description,
      category: item.category,
      menuType: item.menuType,
      priceModifier: "0",
    });
  }
  console.log(`Seeded ${brunchMenuItems.length} brunch menu items`);
  
  // Seed Dinner Menu Items
  for (const item of dinnerMenuItems) {
    await db.insert(menuItems).values({
      name: item.name,
      description: item.description,
      category: item.category,
      menuType: item.menuType,
      priceModifier: "0",
    });
  }
  console.log(`Seeded ${dinnerMenuItems.length} dinner menu items`);
  
  // Seed Brunch Packages
  for (const pkg of brunchPackages) {
    await db.insert(packages).values({
      name: pkg.name,
      menuType: pkg.menuType,
      pricePerPerson: pkg.pricePerPerson.toString(),
      description: pkg.description,
      limits: pkg.limits,
    });
  }
  console.log(`Seeded ${brunchPackages.length} brunch packages`);
  
  // Seed Dinner Packages
  for (const pkg of dinnerPackages) {
    await db.insert(packages).values({
      name: pkg.name,
      menuType: pkg.menuType,
      pricePerPerson: pkg.pricePerPerson.toString(),
      description: pkg.description,
      limits: pkg.limits,
    });
  }
  console.log(`Seeded ${dinnerPackages.length} dinner packages`);
  
  // Seed Upgrades
  for (const upgrade of seafoodUpgrades) {
    await db.insert(upgrades).values({
      name: upgrade.name,
      menuType: upgrade.menuType,
      pricePerPerson: upgrade.pricePerPerson.toString(),
      description: upgrade.description,
      items: upgrade.items,
    });
  }
  console.log(`Seeded ${seafoodUpgrades.length} upgrades`);
  
  // Seed Beverages
  for (const bev of beverageData) {
    await db.insert(beverages).values({
      name: bev.name,
      menuType: bev.menuType,
      price: bev.price.toString(),
      unit: bev.unit,
    });
  }
  console.log(`Seeded ${beverageData.length} beverages`);
  
  // Seed Elevated Treats
  for (const treat of elevatedTreatsData) {
    await db.insert(elevatedTreats).values({
      name: treat.name,
      description: treat.description,
      pricePerItem: treat.pricePerItem.toString(),
    });
  }
  console.log(`Seeded ${elevatedTreatsData.length} elevated treats`);
  
  console.log("Database seeding complete!");
}
