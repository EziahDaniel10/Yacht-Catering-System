import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { z } from "zod";
import { seedDatabase } from "./seed";
import { getUncachableResendClient } from "./resend";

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

  app.post("/api/orders/:id/confirm", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      if (order.confirmationStatus === "confirmed") {
        return res.status(400).json({ error: "Order already confirmed" });
      }

      let packageName = "Treats Only";
      if (order.packageId) {
        const pkg = await storage.getPackageById(order.packageId);
        if (pkg) {
          packageName = pkg.name;
        }
      }

      const isPackageOrder = order.orderType === "package";
      const depositLabel = isPackageOrder ? "Deposit Paid (50%)" : "Total Paid";

      const { client, fromEmail } = await getUncachableResendClient();

      const emailResult = await client.emails.send({
        from: fromEmail || "Chef B Meals <onboarding@resend.dev>",
        to: [order.email],
        subject: `Order Confirmed - ${order.orderNumber} | Chef B Meals`,
        html: `
          <div style="font-family: 'Montserrat', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #faf8f5; padding: 0;">
            <div style="background: linear-gradient(135deg, #6b3a1f 0%, #8B5A2B 50%, #a0704b 100%); padding: 32px 24px; text-align: center;">
              <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; color: #fff; margin: 0; font-size: 28px; font-weight: 600;">Chef B Meals</h1>
              <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; letter-spacing: 1px;">LUXURY YACHT CATERING</p>
            </div>
            <div style="padding: 32px 24px;">
              <div style="background: #fff; border-radius: 12px; padding: 24px; border: 1px solid #e8e0d8;">
                <h2 style="font-family: 'Cormorant Garamond', Georgia, serif; color: #6b3a1f; margin: 0 0 8px; font-size: 24px;">Your Order is Confirmed!</h2>
                <p style="color: #666; margin: 0 0 24px; font-size: 15px;">Thank you, ${order.fullName}. We're excited to cater your event.</p>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">Order Number</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #333;">${order.orderNumber}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">Package</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #333;">${packageName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">Event Date</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #333;">${order.eventDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">Guests</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #333;">${order.numberOfGuests}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">Total</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #333;">$${Number(order.subtotal).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; color: #888; font-size: 13px;">${depositLabel}</td>
                    <td style="padding: 10px 0; border-bottom: 1px solid #f0ebe5; text-align: right; font-weight: 600; color: #2a9d8f;">$${Number(order.depositAmount).toFixed(2)}</td>
                  </tr>
                  ${isPackageOrder ? `<tr>
                    <td style="padding: 10px 0; color: #888; font-size: 13px;">Remaining Balance</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #c44;">$${Number(order.remainingBalance).toFixed(2)}</td>
                  </tr>` : ''}
                </table>
              </div>
              ${order.notes ? `<div style="background: #fff; border-radius: 12px; padding: 20px; margin-top: 16px; border: 1px solid #e8e0d8;">
                <p style="color: #888; font-size: 13px; margin: 0 0 4px;">Special Notes</p>
                <p style="color: #333; margin: 0; font-size: 14px;">${order.notes}</p>
              </div>` : ''}
              <div style="text-align: center; margin-top: 24px; padding: 20px;">
                <p style="color: #888; font-size: 13px; margin: 0;">Questions? Reply to this email or contact us directly.</p>
                <p style="color: #6b3a1f; font-weight: 600; font-size: 14px; margin: 12px 0 0;">Chef B Meals - Soul & Creole Yacht Catering</p>
              </div>
            </div>
          </div>
        `,
      });

      if (emailResult.error) {
        console.error("Resend email error:", emailResult.error);
        return res.status(500).json({ error: "Failed to send confirmation email" });
      }

      const updatedOrder = await storage.updateOrderConfirmationStatus(order.id, "confirmed");
      res.json(updatedOrder);
    } catch (error) {
      console.error("Error confirming order:", error);
      res.status(500).json({ error: "Failed to confirm order and send email" });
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
