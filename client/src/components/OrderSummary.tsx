import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOrder } from "@/context/OrderContext";
import { Users, Minus, Plus, ChefHat, Utensils, Wine, Sparkles, Cookie } from "lucide-react";
import type { PackageLimits } from "@shared/schema";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function OrderSummary() {
  const { 
    selectedPackage, 
    numberOfGuests, 
    setNumberOfGuests,
    selectedMenuItems,
    selectedUpgrade,
    selectedBeverages,
    selectedElevatedTreats,
    getEstimatedTotal,
    isTreatsOnlyOrder,
    step
  } = useOrder();

  const treatsOnly = isTreatsOnlyOrder();
  
  // Show summary for package orders OR treats-only orders
  if (!selectedPackage && !treatsOnly) return null;

  const handleDecrement = () => {
    if (numberOfGuests > 1) {
      setNumberOfGuests(numberOfGuests - 1);
    }
  };

  const handleIncrement = () => {
    if (numberOfGuests < 100) {
      setNumberOfGuests(numberOfGuests + 1);
    }
  };

  const packageTotal = selectedPackage ? Number(selectedPackage.pricePerPerson) * numberOfGuests : 0;
  const upgradeTotal = selectedUpgrade ? Number(selectedUpgrade.pricePerPerson) * numberOfGuests : 0;
  const beverageTotal = selectedBeverages.reduce((sum, { beverage, quantity }) => 
    sum + Number(beverage.price) * quantity, 0
  );
  const treatsTotal = selectedElevatedTreats.reduce((sum, { treat, quantity }) => 
    sum + Number(treat.pricePerItem) * quantity, 0
  );
  const estimatedTotal = getEstimatedTotal();
  // For treats-only orders, full payment. For package orders, 50% deposit
  const depositAmount = treatsOnly ? estimatedTotal : estimatedTotal * 0.5;

  const limits = selectedPackage?.limits as PackageLimits | undefined;
  const menuItemCount = selectedMenuItems.length;
  const totalLimits = limits ? Object.values(limits).reduce((sum, val) => sum + (val || 0), 0) : 0;

  return (
    <Card className="sticky top-4" data-testid="order-summary">
      <CardHeader className="pb-3">
        <CardTitle className="font-serif text-lg flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          Order Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Guest counter - only for package orders (per-person pricing) */}
        {selectedPackage && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Users className="w-4 h-4" />
                Guests
              </span>
              <div className="flex items-center gap-2">
                <Button 
                  size="icon" 
                  variant="outline" 
                  className="h-7 w-7"
                  onClick={handleDecrement}
                  disabled={numberOfGuests <= 1}
                  data-testid="button-decrement-guests"
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <span className="w-8 text-center font-medium" data-testid="text-guest-count">
                  {numberOfGuests}
                </span>
                <Button 
                  size="icon" 
                  variant="outline" 
                  className="h-7 w-7"
                  onClick={handleIncrement}
                  disabled={numberOfGuests >= 100}
                  data-testid="button-increment-guests"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="border-t border-border pt-3 space-y-2">
          {/* Package details - only for package orders */}
          {selectedPackage && (
            <>
              <div className="flex items-start justify-between text-sm">
                <div className="flex items-center gap-1">
                  <ChefHat className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate max-w-[120px]">{selectedPackage.name}</span>
                </div>
                <span className="font-medium whitespace-nowrap">{formatCurrency(packageTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground pl-5">
                {formatCurrency(Number(selectedPackage.pricePerPerson))} x {numberOfGuests} guests
              </p>

              {step >= 2 && menuItemCount > 0 && (
                <div className="flex items-center justify-between text-sm pl-5">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Utensils className="w-3 h-3" />
                    Menu items
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {menuItemCount}/{totalLimits}
                  </Badge>
                </div>
              )}
            </>
          )}
          
          {/* Treats-only order header */}
          {treatsOnly && (
            <div className="flex items-start justify-between text-sm">
              <div className="flex items-center gap-1">
                <Cookie className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Elevated Treats</span>
              </div>
              <span className="font-medium whitespace-nowrap">{formatCurrency(treatsTotal)}</span>
            </div>
          )}

          {selectedUpgrade && (
            <>
              <div className="flex items-start justify-between text-sm">
                <div className="flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate max-w-[120px]">{selectedUpgrade.name}</span>
                </div>
                <span className="font-medium whitespace-nowrap">{formatCurrency(upgradeTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground pl-5">
                +{formatCurrency(Number(selectedUpgrade.pricePerPerson))}/person
              </p>
            </>
          )}

          {selectedBeverages.length > 0 && (
            <>
              <div className="flex items-start justify-between text-sm">
                <div className="flex items-center gap-1">
                  <Wine className="w-4 h-4 text-muted-foreground" />
                  <span>Beverages</span>
                </div>
                <span className="font-medium whitespace-nowrap">{formatCurrency(beverageTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground pl-5">
                {selectedBeverages.length} item{selectedBeverages.length > 1 ? 's' : ''}
              </p>
            </>
          )}

          {selectedElevatedTreats.length > 0 && (
            <>
              <div className="flex items-start justify-between text-sm">
                <div className="flex items-center gap-1">
                  <Cookie className="w-4 h-4 text-muted-foreground" />
                  <span>Elevated Treats</span>
                </div>
                <span className="font-medium whitespace-nowrap">{formatCurrency(treatsTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground pl-5">
                {selectedElevatedTreats.reduce((sum, t) => sum + t.quantity, 0)} item{selectedElevatedTreats.reduce((sum, t) => sum + t.quantity, 0) > 1 ? 's' : ''}
              </p>
            </>
          )}
        </div>

        <div className="border-t border-border pt-3 space-y-2">
          <div className="flex justify-between">
            <span className="font-medium">Estimated Total</span>
            <span className="font-serif text-lg font-semibold text-primary">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{treatsOnly ? "Full Payment Due" : "50% Deposit Due"}</span>
            <span>{formatCurrency(depositAmount)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
