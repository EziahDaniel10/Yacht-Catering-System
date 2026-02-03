import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrder } from "@/context/OrderContext";
import { Check, Plus, Minus, ChevronLeft, Sparkles, Wine } from "lucide-react";
import type { MenuItem, Upgrade, Beverage, PackageLimits } from "@shared/schema";
import { getCategoryDisplayName } from "@/lib/menu-data";

function MenuItemCard({ item, isSelected, canSelect, onToggle }: {
  item: MenuItem;
  isSelected: boolean;
  canSelect: boolean;
  onToggle: () => void;
}) {
  const isDisabled = !isSelected && !canSelect;
  
  return (
    <div
      className={`
        p-4 rounded-md border transition-all duration-200 cursor-pointer
        ${isSelected 
          ? 'border-primary bg-primary/5' 
          : isDisabled 
            ? 'border-border bg-muted/50 opacity-60 cursor-not-allowed' 
            : 'border-border hover-elevate'
        }
      `}
      onClick={() => !isDisabled && onToggle()}
      data-testid={`menu-item-${item.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm leading-tight">{item.name}</h4>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
        </div>
        <div className={`
          w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center transition-colors
          ${isSelected 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-muted text-muted-foreground'
          }
        `}>
          {isSelected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </div>
      </div>
    </div>
  );
}

function CategorySection({ category, items, limits }: {
  category: string;
  items: MenuItem[];
  limits: PackageLimits;
}) {
  const { getItemCountByCategory, isItemSelected, canSelectMore, addMenuItem, removeMenuItem } = useOrder();
  
  const limit = limits[category as keyof PackageLimits];
  if (!limit || limit === 0) return null;
  
  const selectedCount = getItemCountByCategory(category);
  const canSelect = canSelectMore(category);

  return (
    <div className="space-y-4" data-testid={`category-${category}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl font-medium">{getCategoryDisplayName(category)}</h3>
        <Badge variant={selectedCount === limit ? "default" : "secondary"}>
          {selectedCount} of {limit} selected
        </Badge>
      </div>
      
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            isSelected={isItemSelected(item.id)}
            canSelect={canSelect}
            onToggle={() => {
              if (isItemSelected(item.id)) {
                removeMenuItem(item.id);
              } else if (canSelect) {
                addMenuItem(item);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}

function UpgradeSection() {
  const { menuType, selectedUpgrade, setSelectedUpgrade } = useOrder();
  
  const { data: upgrades, isLoading } = useQuery<Upgrade[]>({
    queryKey: [`/api/upgrades?menuType=${menuType}`],
    enabled: !!menuType,
  });

  if (isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  if (!upgrades || upgrades.length === 0) return null;

  return (
    <div className="space-y-4" data-testid="upgrade-section">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="font-serif text-xl font-medium">Premium Upgrades</h3>
      </div>
      
      <div className="grid gap-4">
        {upgrades.map((upgrade) => {
          const isSelected = selectedUpgrade?.id === upgrade.id;
          return (
            <Card
              key={upgrade.id}
              className={`cursor-pointer transition-all hover-elevate ${
                isSelected ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedUpgrade(isSelected ? null : upgrade)}
              data-testid={`upgrade-${upgrade.id}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{upgrade.name}</CardTitle>
                    <CardDescription className="text-sm mt-1">{upgrade.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">+${Number(upgrade.pricePerPerson)}/person</Badge>
                    <div className={`
                      w-6 h-6 rounded-full flex items-center justify-center
                      ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
                    `}>
                      {isSelected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {(upgrade.items as string[]).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function BeverageSection() {
  const { menuType, selectedBeverages, addBeverage, removeBeverage, updateBeverageQuantity } = useOrder();
  
  const { data: beverages, isLoading } = useQuery<Beverage[]>({
    queryKey: [`/api/beverages?menuType=${menuType}`],
    enabled: !!menuType,
  });

  if (isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  if (!beverages || beverages.length === 0) return null;

  const getBeverageQuantity = (beverageId: string) => {
    return selectedBeverages.find(b => b.beverage.id === beverageId)?.quantity || 0;
  };

  return (
    <div className="space-y-4" data-testid="beverage-section">
      <div className="flex items-center gap-2">
        <Wine className="w-5 h-5 text-primary" />
        <h3 className="font-serif text-xl font-medium">Wine & Cocktails</h3>
        <span className="text-sm text-muted-foreground">(Optional)</span>
      </div>
      
      <div className="grid gap-3 sm:grid-cols-2">
        {beverages.map((beverage) => {
          const quantity = getBeverageQuantity(beverage.id);
          return (
            <div
              key={beverage.id}
              className="p-4 rounded-md border border-border flex items-center justify-between"
              data-testid={`beverage-${beverage.id}`}
            >
              <div>
                <h4 className="font-medium text-sm">{beverage.name}</h4>
                <p className="text-xs text-muted-foreground">
                  ${Number(beverage.price)} per {beverage.unit}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                {quantity > 0 ? (
                  <>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => updateBeverageQuantity(beverage.id, quantity - 1)}
                      data-testid={`button-decrease-${beverage.id}`}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{quantity}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => updateBeverageQuantity(beverage.id, quantity + 1)}
                      data-testid={`button-increase-${beverage.id}`}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addBeverage(beverage)}
                    data-testid={`button-add-${beverage.id}`}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MenuSelection() {
  const { menuType, selectedPackage, selectedMenuItems, setStep } = useOrder();
  
  const { data: menuItems, isLoading } = useQuery<MenuItem[]>({
    queryKey: [`/api/menu-items?menuType=${menuType}`],
    enabled: !!menuType,
  });

  if (!selectedPackage || !menuType) {
    return null;
  }

  const limits = selectedPackage.limits as PackageLimits;
  
  // Group items by category
  const categories = ['small_bites', 'proteins', 'sides', 'sweets', 'desserts'];
  const itemsByCategory: Record<string, MenuItem[]> = {};
  
  menuItems?.forEach(item => {
    if (!itemsByCategory[item.category]) {
      itemsByCategory[item.category] = [];
    }
    itemsByCategory[item.category].push(item);
  });

  // Check if all required items are selected
  const getMissingSelections = () => {
    const missing: string[] = [];
    categories.forEach(cat => {
      const limit = limits[cat as keyof PackageLimits];
      if (!limit) return;
      const count = selectedMenuItems.filter(item => item.category === cat).length;
      if (count < limit) {
        const remaining = limit - count;
        missing.push(`${remaining} more ${getCategoryDisplayName(cat)}`);
      }
    });
    return missing;
  };

  const missingSelections = getMissingSelections();
  const allItemsSelected = missingSelections.length === 0;

  const handleBack = () => {
    setStep(1);
  };

  const handleContinue = () => {
    if (allItemsSelected) {
      setStep(3);
    }
  };

  return (
    <div className="space-y-8" data-testid="menu-selection">
      {/* Header */}
      <div className="text-center space-y-2">
        <Badge variant="outline" className="mb-2">{selectedPackage.name}</Badge>
        <h2 className="font-serif text-3xl font-semibold">Customize Your Menu</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Select your preferred items from each category based on your package
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <div className="space-y-10">
          {categories.map(cat => {
            const items = itemsByCategory[cat] || [];
            if (items.length === 0) return null;
            return (
              <CategorySection
                key={cat}
                category={cat}
                items={items}
                limits={limits}
              />
            );
          })}
          
          <UpgradeSection />
          
          {menuType === "brunch" && <BeverageSection />}
        </div>
      )}

      {/* Navigation */}
      <div className="flex flex-col gap-4 pt-6 border-t border-border">
        {!allItemsSelected && (
          <div className="text-center p-3 bg-muted/50 rounded-md">
            <p className="text-sm text-muted-foreground">
              Still needed: {missingSelections.join(', ')}
            </p>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={handleBack} data-testid="button-back-to-packages">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Packages
          </Button>
          
          <Button 
            onClick={handleContinue} 
            disabled={!allItemsSelected}
            data-testid="button-continue-to-details"
          >
            Continue to Event Details
          </Button>
        </div>
      </div>
    </div>
  );
}
