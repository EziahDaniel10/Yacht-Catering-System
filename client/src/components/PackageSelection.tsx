import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrder } from "@/context/OrderContext";
import { Sun, Moon, Check, Users, ChefHat, Cookie, Plus, Minus } from "lucide-react";
import type { Package, MenuType, PackageLimits, ElevatedTreat } from "@shared/schema";

type TabType = "brunch" | "dinner" | "treats";

function PackageCard({ pkg, isSelected, onSelect }: { 
  pkg: Package; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  const limits = pkg.limits as PackageLimits;
  
  const formatLimits = () => {
    const parts: string[] = [];
    if (limits.proteins) parts.push(`${limits.proteins} Protein${limits.proteins > 1 ? 's' : ''}`);
    if (limits.sides) parts.push(`${limits.sides} Side${limits.sides > 1 ? 's' : ''}`);
    if (limits.small_bites) parts.push(`${limits.small_bites} Starter${limits.small_bites > 1 ? 's' : ''}`);
    if (limits.sweets) parts.push(`${limits.sweets} Sweet${limits.sweets > 1 ? 's' : ''}`);
    if (limits.desserts) parts.push(`${limits.desserts} Dessert${limits.desserts > 1 ? 's' : ''}`);
    return parts.join(' • ');
  };

  return (
    <Card 
      className={`
        relative cursor-pointer transition-all duration-300 hover-elevate
        ${isSelected ? 'ring-2 ring-primary' : ''}
      `}
      onClick={onSelect}
      data-testid={`package-card-${pkg.id}`}
    >
      {isSelected && (
        <div className="absolute top-3 right-3">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
            <Check className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 pr-8">
          <CardTitle className="font-serif text-lg leading-tight">{pkg.name}</CardTitle>
        </div>
        <CardDescription className="text-sm mt-2">{pkg.description}</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-serif font-semibold text-primary">
            ${Number(pkg.pricePerPerson)}
          </span>
          <span className="text-sm text-muted-foreground">per person</span>
        </div>
        
        <div className="pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
            <ChefHat className="w-3 h-3" />
            Includes
          </p>
          <p className="text-sm text-foreground/80">{formatLimits()}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PackageSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full mt-2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-4 w-full mt-4" />
      </CardContent>
    </Card>
  );
}

function TreatCard({ treat, quantity, onAdd, onRemove }: {
  treat: ElevatedTreat;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}) {
  return (
    <Card className="relative" data-testid={`treat-card-${treat.id}`}>
      <CardHeader className="pb-3">
        <CardTitle className="font-serif text-lg leading-tight">{treat.name}</CardTitle>
        <CardDescription className="text-sm mt-1">{treat.description}</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-serif font-semibold text-primary">
            ${Number(treat.pricePerItem)}
          </span>
          <span className="text-sm text-muted-foreground">each</span>
        </div>
        
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-sm text-muted-foreground">Quantity</span>
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="outline"
              onClick={onRemove}
              disabled={quantity === 0}
              data-testid={`button-remove-treat-${treat.id}`}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="w-8 text-center font-medium" data-testid={`treat-quantity-${treat.id}`}>
              {quantity}
            </span>
            <Button
              size="icon"
              variant="outline"
              onClick={onAdd}
              data-testid={`button-add-treat-${treat.id}`}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PackageSelection() {
  const { 
    menuType, 
    setMenuType, 
    selectedPackage, 
    setSelectedPackage, 
    clearMenuItems, 
    setStep,
    selectedElevatedTreats,
    addElevatedTreat,
    updateElevatedTreatQuantity,
  } = useOrder();
  
  const [activeTab, setActiveTab] = useState<TabType | null>(null);
  
  const { data: packages, isLoading } = useQuery<Package[]>({
    queryKey: [`/api/packages?menuType=${menuType}`],
    enabled: !!menuType && activeTab !== "treats",
  });

  const { data: treats, isLoading: treatsLoading } = useQuery<ElevatedTreat[]>({
    queryKey: ['/api/elevated-treats'],
    enabled: activeTab === "treats",
  });

  const handleTabSelect = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === "brunch" || tab === "dinner") {
      if (tab !== menuType) {
        setMenuType(tab);
        setSelectedPackage(null);
        clearMenuItems();
      }
    }
  };

  const handlePackageSelect = (pkg: Package) => {
    if (pkg.id !== selectedPackage?.id) {
      setSelectedPackage(pkg);
      clearMenuItems();
    }
  };

  const handleContinue = () => {
    if (selectedPackage) {
      setStep(2);
    }
  };

  const getTreatQuantity = (treatId: string): number => {
    const found = selectedElevatedTreats.find(t => t.treat.id === treatId);
    return found ? found.quantity : 0;
  };

  const handleAddTreat = (treat: ElevatedTreat) => {
    addElevatedTreat(treat);
  };

  const handleRemoveTreat = (treatId: string) => {
    const current = getTreatQuantity(treatId);
    if (current > 0) {
      updateElevatedTreatQuantity(treatId, current - 1);
    }
  };

  return (
    <div className="space-y-8" data-testid="package-selection">
      {/* Menu Type Selection */}
      <div className="text-center space-y-4">
        <h2 className="font-serif text-3xl font-semibold">Choose Your Experience</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Select the type of service that best fits your yacht charter
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button
            size="lg"
            variant={activeTab === "brunch" ? "default" : "outline"}
            onClick={() => handleTabSelect("brunch")}
            className="min-w-[180px] gap-2"
            data-testid="button-brunch"
          >
            <Sun className="w-5 h-5" />
            Yacht Brunch
          </Button>
          
          <Button
            size="lg"
            variant={activeTab === "dinner" ? "default" : "outline"}
            onClick={() => handleTabSelect("dinner")}
            className="min-w-[180px] gap-2"
            data-testid="button-dinner"
          >
            <Moon className="w-5 h-5" />
            Lunch & Dinner
          </Button>
          
          <Button
            size="lg"
            variant={activeTab === "treats" ? "default" : "outline"}
            onClick={() => handleTabSelect("treats")}
            className="min-w-[180px] gap-2"
            data-testid="button-elevated-treats"
          >
            <Cookie className="w-5 h-5" />
            Elevated Treats
          </Button>
        </div>
      </div>

      {/* Package Cards */}
      {(activeTab === "brunch" || activeTab === "dinner") && (
        <div className="space-y-6">
          <div className="text-center">
            <Badge variant="secondary" className="mb-3">
              <Users className="w-3 h-3 mr-1" />
              {menuType === "brunch" ? "Brunch Packages" : "Lunch & Dinner Packages"}
            </Badge>
            <h3 className="font-serif text-2xl font-medium">Select Your Package</h3>
            <p className="text-sm text-muted-foreground mt-2">
              {menuType === "brunch" 
                ? "Elevated brunch with soul & Creole touches, designed for the water"
                : "Elevated comfort with coastal influence, effortless yacht service"
              }
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <PackageSkeleton />
              <PackageSkeleton />
              <PackageSkeleton />
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages?.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  isSelected={selectedPackage?.id === pkg.id}
                  onSelect={() => handlePackageSelect(pkg)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Elevated Treats */}
      {activeTab === "treats" && (
        <div className="space-y-6">
          <div className="text-center">
            <Badge variant="secondary" className="mb-3">
              <Cookie className="w-3 h-3 mr-1" />
              Sweet Add-Ons
            </Badge>
            <h3 className="font-serif text-2xl font-medium">Elevated Treats</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Add delicious treats to any package. Priced per item.
            </p>
          </div>

          {treatsLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <PackageSkeleton />
              <PackageSkeleton />
              <PackageSkeleton />
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {treats?.map((treat) => (
                <TreatCard
                  key={treat.id}
                  treat={treat}
                  quantity={getTreatQuantity(treat.id)}
                  onAdd={() => handleAddTreat(treat)}
                  onRemove={() => handleRemoveTreat(treat.id)}
                />
              ))}
            </div>
          )}
          
          {selectedElevatedTreats.length > 0 && (
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                {selectedElevatedTreats.reduce((sum, t) => sum + t.quantity, 0)} treats added to your order
              </p>
            </div>
          )}
        </div>
      )}

      {/* Continue Button */}
      {selectedPackage && (
        <div className="flex justify-center pt-4">
          <Button 
            size="lg" 
            onClick={handleContinue}
            className="min-w-[200px]"
            data-testid="button-continue-to-menu"
          >
            Continue to Menu Selection
          </Button>
        </div>
      )}
      
      {/* Treats Only - Continue to Event Details */}
      {activeTab === "treats" && selectedElevatedTreats.length > 0 && !selectedPackage && (
        <div className="flex justify-center pt-4">
          <Button 
            size="lg" 
            onClick={() => setStep(3)}
            className="min-w-[200px]"
            data-testid="button-continue-treats-only"
          >
            Continue to Event Details
          </Button>
        </div>
      )}
    </div>
  );
}
