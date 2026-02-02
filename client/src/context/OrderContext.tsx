import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Package, MenuItem, Upgrade, Beverage, GuestInfo, MenuType, PackageLimits } from "@shared/schema";

interface SelectedBeverage {
  beverage: Beverage;
  quantity: number;
}

interface OrderContextType {
  // Current step (1-5)
  step: number;
  setStep: (step: number) => void;
  
  // Menu type selection
  menuType: MenuType | null;
  setMenuType: (type: MenuType | null) => void;
  
  // Package selection
  selectedPackage: Package | null;
  setSelectedPackage: (pkg: Package | null) => void;
  
  // Menu item selections
  selectedMenuItems: MenuItem[];
  addMenuItem: (item: MenuItem) => void;
  removeMenuItem: (itemId: string) => void;
  clearMenuItems: () => void;
  getItemCountByCategory: (category: string) => number;
  isItemSelected: (itemId: string) => boolean;
  canSelectMore: (category: string) => boolean;
  
  // Upgrade selection
  selectedUpgrade: Upgrade | null;
  setSelectedUpgrade: (upgrade: Upgrade | null) => void;
  
  // Beverage selections
  selectedBeverages: SelectedBeverage[];
  addBeverage: (beverage: Beverage) => void;
  removeBeverage: (beverageId: string) => void;
  updateBeverageQuantity: (beverageId: string, quantity: number) => void;
  
  // Guest information
  guestInfo: GuestInfo | null;
  setGuestInfo: (info: GuestInfo | null) => void;
  
  // Calculations
  calculateSubtotal: () => number;
  calculateDeposit: () => number;
  calculateRemainingBalance: () => number;
  
  // Reset
  resetOrder: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1);
  const [menuType, setMenuType] = useState<MenuType | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [selectedMenuItems, setSelectedMenuItems] = useState<MenuItem[]>([]);
  const [selectedUpgrade, setSelectedUpgrade] = useState<Upgrade | null>(null);
  const [selectedBeverages, setSelectedBeverages] = useState<SelectedBeverage[]>([]);
  const [guestInfo, setGuestInfo] = useState<GuestInfo | null>(null);

  const addMenuItem = useCallback((item: MenuItem) => {
    setSelectedMenuItems(prev => [...prev, item]);
  }, []);

  const removeMenuItem = useCallback((itemId: string) => {
    setSelectedMenuItems(prev => prev.filter(item => item.id !== itemId));
  }, []);

  const clearMenuItems = useCallback(() => {
    setSelectedMenuItems([]);
  }, []);

  const getItemCountByCategory = useCallback((category: string): number => {
    return selectedMenuItems.filter(item => item.category === category).length;
  }, [selectedMenuItems]);

  const isItemSelected = useCallback((itemId: string): boolean => {
    return selectedMenuItems.some(item => item.id === itemId);
  }, [selectedMenuItems]);

  const canSelectMore = useCallback((category: string): boolean => {
    if (!selectedPackage) return false;
    const limits = selectedPackage.limits as PackageLimits;
    const limit = limits[category as keyof PackageLimits];
    if (limit === undefined) return false;
    return getItemCountByCategory(category) < limit;
  }, [selectedPackage, getItemCountByCategory]);

  const addBeverage = useCallback((beverage: Beverage) => {
    setSelectedBeverages(prev => {
      const existing = prev.find(b => b.beverage.id === beverage.id);
      if (existing) {
        return prev.map(b => 
          b.beverage.id === beverage.id 
            ? { ...b, quantity: b.quantity + 1 }
            : b
        );
      }
      return [...prev, { beverage, quantity: 1 }];
    });
  }, []);

  const removeBeverage = useCallback((beverageId: string) => {
    setSelectedBeverages(prev => prev.filter(b => b.beverage.id !== beverageId));
  }, []);

  const updateBeverageQuantity = useCallback((beverageId: string, quantity: number) => {
    if (quantity <= 0) {
      removeBeverage(beverageId);
      return;
    }
    setSelectedBeverages(prev => 
      prev.map(b => 
        b.beverage.id === beverageId 
          ? { ...b, quantity }
          : b
      )
    );
  }, [removeBeverage]);

  const calculateSubtotal = useCallback((): number => {
    if (!selectedPackage || !guestInfo) return 0;
    
    let total = Number(selectedPackage.pricePerPerson) * guestInfo.numberOfGuests;
    
    if (selectedUpgrade) {
      total += Number(selectedUpgrade.pricePerPerson) * guestInfo.numberOfGuests;
    }
    
    for (const { beverage, quantity } of selectedBeverages) {
      total += Number(beverage.price) * quantity;
    }
    
    return total;
  }, [selectedPackage, selectedUpgrade, selectedBeverages, guestInfo]);

  const calculateDeposit = useCallback((): number => {
    return calculateSubtotal() * 0.5;
  }, [calculateSubtotal]);

  const calculateRemainingBalance = useCallback((): number => {
    return calculateSubtotal() - calculateDeposit();
  }, [calculateSubtotal, calculateDeposit]);

  const resetOrder = useCallback(() => {
    setStep(1);
    setMenuType(null);
    setSelectedPackage(null);
    setSelectedMenuItems([]);
    setSelectedUpgrade(null);
    setSelectedBeverages([]);
    setGuestInfo(null);
  }, []);

  const value: OrderContextType = {
    step,
    setStep,
    menuType,
    setMenuType,
    selectedPackage,
    setSelectedPackage,
    selectedMenuItems,
    addMenuItem,
    removeMenuItem,
    clearMenuItems,
    getItemCountByCategory,
    isItemSelected,
    canSelectMore,
    selectedUpgrade,
    setSelectedUpgrade,
    selectedBeverages,
    addBeverage,
    removeBeverage,
    updateBeverageQuantity,
    guestInfo,
    setGuestInfo,
    calculateSubtotal,
    calculateDeposit,
    calculateRemainingBalance,
    resetOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error("useOrder must be used within an OrderProvider");
  }
  return context;
}
