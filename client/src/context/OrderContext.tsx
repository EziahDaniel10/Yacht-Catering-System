import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Package, MenuItem, Upgrade, Beverage, ElevatedTreat, GuestInfo, MenuType, PackageLimits } from "@shared/schema";

interface SelectedBeverage {
  beverage: Beverage;
  quantity: number;
}

interface SelectedTreat {
  treat: ElevatedTreat;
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
  
  // Guest count (before full form)
  numberOfGuests: number;
  setNumberOfGuests: (count: number) => void;
  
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
  
  // Elevated Treats selections
  selectedElevatedTreats: SelectedTreat[];
  addElevatedTreat: (treat: ElevatedTreat) => void;
  removeElevatedTreat: (treatId: string) => void;
  updateElevatedTreatQuantity: (treatId: string, quantity: number) => void;
  
  // Guest information
  guestInfo: GuestInfo | null;
  setGuestInfo: (info: GuestInfo | null) => void;
  
  // Calculations
  calculateSubtotal: () => number;
  calculateDeposit: () => number;
  calculateRemainingBalance: () => number;
  getEstimatedTotal: () => number;
  isTreatsOnlyOrder: () => boolean;
  
  // Reset
  resetOrder: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1);
  const [menuType, setMenuType] = useState<MenuType | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [numberOfGuests, setNumberOfGuests] = useState(10);
  const [selectedMenuItems, setSelectedMenuItems] = useState<MenuItem[]>([]);
  const [selectedUpgrade, setSelectedUpgrade] = useState<Upgrade | null>(null);
  const [selectedBeverages, setSelectedBeverages] = useState<SelectedBeverage[]>([]);
  const [selectedElevatedTreats, setSelectedElevatedTreats] = useState<SelectedTreat[]>([]);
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

  const addElevatedTreat = useCallback((treat: ElevatedTreat) => {
    setSelectedElevatedTreats(prev => {
      const existing = prev.find(t => t.treat.id === treat.id);
      if (existing) {
        return prev.map(t => 
          t.treat.id === treat.id 
            ? { ...t, quantity: t.quantity + 1 }
            : t
        );
      }
      return [...prev, { treat, quantity: 1 }];
    });
  }, []);

  const removeElevatedTreat = useCallback((treatId: string) => {
    setSelectedElevatedTreats(prev => prev.filter(t => t.treat.id !== treatId));
  }, []);

  const updateElevatedTreatQuantity = useCallback((treatId: string, quantity: number) => {
    if (quantity <= 0) {
      removeElevatedTreat(treatId);
      return;
    }
    setSelectedElevatedTreats(prev => 
      prev.map(t => 
        t.treat.id === treatId 
          ? { ...t, quantity }
          : t
      )
    );
  }, [removeElevatedTreat]);

  const isTreatsOnlyOrder = useCallback((): boolean => {
    return !selectedPackage && selectedElevatedTreats.length > 0;
  }, [selectedPackage, selectedElevatedTreats]);

  const getEstimatedTotal = useCallback((): number => {
    let total = 0;
    
    if (selectedPackage) {
      total += Number(selectedPackage.pricePerPerson) * numberOfGuests;
      
      if (selectedUpgrade) {
        total += Number(selectedUpgrade.pricePerPerson) * numberOfGuests;
      }
    }
    
    for (const { beverage, quantity } of selectedBeverages) {
      total += Number(beverage.price) * quantity;
    }
    
    for (const { treat, quantity } of selectedElevatedTreats) {
      total += Number(treat.pricePerItem) * quantity;
    }
    
    return total;
  }, [selectedPackage, selectedUpgrade, selectedBeverages, selectedElevatedTreats, numberOfGuests]);

  const calculateSubtotal = useCallback((): number => {
    let total = 0;
    
    // Package-based pricing (per person)
    if (selectedPackage && guestInfo) {
      total += Number(selectedPackage.pricePerPerson) * guestInfo.numberOfGuests;
      
      if (selectedUpgrade) {
        total += Number(selectedUpgrade.pricePerPerson) * guestInfo.numberOfGuests;
      }
    }
    
    // Beverages (flat pricing)
    for (const { beverage, quantity } of selectedBeverages) {
      total += Number(beverage.price) * quantity;
    }
    
    // Elevated treats (flat pricing per item)
    for (const { treat, quantity } of selectedElevatedTreats) {
      total += Number(treat.pricePerItem) * quantity;
    }
    
    return total;
  }, [selectedPackage, selectedUpgrade, selectedBeverages, selectedElevatedTreats, guestInfo]);

  const calculateDeposit = useCallback((): number => {
    const subtotal = calculateSubtotal();
    // Treats-only orders require full payment upfront
    if (isTreatsOnlyOrder()) {
      return subtotal;
    }
    // Package orders require 50% deposit
    return subtotal * 0.5;
  }, [calculateSubtotal, isTreatsOnlyOrder]);

  const calculateRemainingBalance = useCallback((): number => {
    // Treats-only orders have no remaining balance (full payment upfront)
    if (isTreatsOnlyOrder()) {
      return 0;
    }
    return calculateSubtotal() - calculateDeposit();
  }, [calculateSubtotal, calculateDeposit, isTreatsOnlyOrder]);

  const resetOrder = useCallback(() => {
    setStep(1);
    setMenuType(null);
    setSelectedPackage(null);
    setNumberOfGuests(10);
    setSelectedMenuItems([]);
    setSelectedUpgrade(null);
    setSelectedBeverages([]);
    setSelectedElevatedTreats([]);
    setGuestInfo(null);
  }, []);

  const value: OrderContextType = {
    step,
    setStep,
    menuType,
    setMenuType,
    selectedPackage,
    setSelectedPackage,
    numberOfGuests,
    setNumberOfGuests,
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
    selectedElevatedTreats,
    addElevatedTreat,
    removeElevatedTreat,
    updateElevatedTreatQuantity,
    guestInfo,
    setGuestInfo,
    calculateSubtotal,
    calculateDeposit,
    calculateRemainingBalance,
    getEstimatedTotal,
    isTreatsOnlyOrder,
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
