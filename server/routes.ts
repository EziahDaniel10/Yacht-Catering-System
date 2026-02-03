import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { z } from "zod";
import { seedDatabase } from "./seed";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database on startup
  try {
    await seedDatabase();
  } catch (error) {
    console.error("Error seeding database:", error);
  }
  
  // Get packages by menu type
  app.get("/api/packages", async (req, res) => {
    try {
      const menuType = req.query.menuType as string | undefined;
      const packages = await storage.getPackages(menuType);
      res.json(packages);
    } catch (error) {
      console.error("Error fetching packages:", error);
      res.status(500).json({ error: "Failed to fetch packages" });
    }
  });

  // Get single package
  app.get("/api/packages/:id", async (req, res) => {
    try {
      const pkg = await storage.getPackageById(req.params.id);
      if (!pkg) {
        return res.status(404).json({ error: "Package not found" });
      }
      res.json(pkg);
    } catch (error) {
      console.error("Error fetching package:", error);
      res.status(500).json({ error: "Failed to fetch package" });
    }
  });

  // Get menu items by menu type
  app.get("/api/menu-items", async (req, res) => {
    try {
      const menuType = req.query.menuType as string | undefined;
      const items = await storage.getMenuItems(menuType);
      res.json(items);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  // Get single menu item
  app.get("/api/menu-items/:id", async (req, res) => {
    try {
      const item = await storage.getMenuItemById(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching menu item:", error);
      res.status(500).json({ error: "Failed to fetch menu item" });
    }
  });

  // Get upgrades by menu type
  app.get("/api/upgrades", async (req, res) => {
    try {
      const menuType = req.query.menuType as string | undefined;
      const upgradesList = await storage.getUpgrades(menuType);
      res.json(upgradesList);
    } catch (error) {
      console.error("Error fetching upgrades:", error);
      res.status(500).json({ error: "Failed to fetch upgrades" });
    }
  });

  // Get single upgrade
  app.get("/api/upgrades/:id", async (req, res) => {
    try {
      const upgrade = await storage.getUpgradeById(req.params.id);
      if (!upgrade) {
        return res.status(404).json({ error: "Upgrade not found" });
      }
      res.json(upgrade);
    } catch (error) {
      console.error("Error fetching upgrade:", error);
      res.status(500).json({ error: "Failed to fetch upgrade" });
    }
  });

  // Get beverages by menu type
  app.get("/api/beverages", async (req, res) => {
    try {
      const menuType = req.query.menuType as string | undefined;
      const beveragesList = await storage.getBeverages(menuType);
      res.json(beveragesList);
    } catch (error) {
      console.error("Error fetching beverages:", error);
      res.status(500).json({ error: "Failed to fetch beverages" });
    }
  });

  // Get single beverage
  app.get("/api/beverages/:id", async (req, res) => {
    try {
      const beverage = await storage.getBeverageById(req.params.id);
      if (!beverage) {
        return res.status(404).json({ error: "Beverage not found" });
      }
      res.json(beverage);
    } catch (error) {
      console.error("Error fetching beverage:", error);
      res.status(500).json({ error: "Failed to fetch beverage" });
    }
  });

  // Get elevated treats
  app.get("/api/elevated-treats", async (req, res) => {
    try {
      const treats = await storage.getElevatedTreats();
      res.json(treats);
    } catch (error) {
      console.error("Error fetching elevated treats:", error);
      res.status(500).json({ error: "Failed to fetch elevated treats" });
    }
  });

  // Get single elevated treat
  app.get("/api/elevated-treats/:id", async (req, res) => {
    try {
      const treat = await storage.getElevatedTreatById(req.params.id);
      if (!treat) {
        return res.status(404).json({ error: "Elevated treat not found" });
      }
      res.json(treat);
    } catch (error) {
      console.error("Error fetching elevated treat:", error);
      res.status(500).json({ error: "Failed to fetch elevated treat" });
    }
  });

  // Create order
  app.post("/api/orders", async (req, res) => {
    try {
      // Validate request body - packageId is optional for treats-only orders
      const orderSchema = z.object({
        fullName: z.string().min(2),
        email: z.string().email(),
        phone: z.string().min(10),
        eventDate: z.string(),
        numberOfGuests: z.number().min(1).max(200),
        notes: z.string().nullable().optional(),
        packageId: z.string().nullable().optional(),
        selectedMenuItems: z.array(z.string()).optional().default([]),
        selectedUpgradeId: z.string().nullable().optional(),
        selectedBeverages: z.array(z.object({
          id: z.string(),
          quantity: z.number(),
        })).nullable().optional(),
        selectedElevatedTreats: z.array(z.object({
          id: z.string(),
          quantity: z.number(),
        })).nullable().optional(),
        subtotal: z.string(),
        depositAmount: z.string(),
        remainingBalance: z.string(),
        paymentStatus: z.string().default("pending"),
        orderType: z.enum(["package", "treats_only"]).default("package"),
      });
      
      const validatedData = orderSchema.parse(req.body);
      
      // For package orders, verify package exists
      if (validatedData.packageId) {
        const pkg = await storage.getPackageById(validatedData.packageId);
        if (!pkg) {
          return res.status(400).json({ error: "Invalid package selected" });
        }
      } else if (validatedData.orderType !== "treats_only") {
        // If no packageId and not treats_only, require packageId
        return res.status(400).json({ error: "Package is required for non-treats orders" });
      }
      
      // For treats-only orders, verify at least one treat is selected
      if (validatedData.orderType === "treats_only") {
        if (!validatedData.selectedElevatedTreats || validatedData.selectedElevatedTreats.length === 0) {
          return res.status(400).json({ error: "At least one treat must be selected for treats-only orders" });
        }
      }
      
      const order = await storage.createOrder({
        fullName: validatedData.fullName,
        email: validatedData.email,
        phone: validatedData.phone,
        eventDate: validatedData.eventDate,
        numberOfGuests: validatedData.numberOfGuests,
        notes: validatedData.notes || null,
        packageId: validatedData.packageId || null,
        selectedMenuItems: validatedData.selectedMenuItems || [],
        selectedUpgradeId: validatedData.selectedUpgradeId || null,
        selectedBeverages: validatedData.selectedBeverages || null,
        selectedElevatedTreats: validatedData.selectedElevatedTreats || null,
        subtotal: validatedData.subtotal,
        depositAmount: validatedData.depositAmount,
        remainingBalance: validatedData.remainingBalance,
        paymentStatus: validatedData.paymentStatus,
        orderType: validatedData.orderType,
        stripePaymentIntentId: null,
      });
      
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid order data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Get all orders (admin)
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Get single order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Get order by order number
  app.get("/api/orders/number/:orderNumber", async (req, res) => {
    try {
      const order = await storage.getOrderByNumber(req.params.orderNumber);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  return httpServer;
}
