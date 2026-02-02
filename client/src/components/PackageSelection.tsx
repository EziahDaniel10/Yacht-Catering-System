import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrder } from "@/context/OrderContext";
import { Sun, Moon, Check, Users, ChefHat } from "lucide-react";
import type { Package, MenuType, PackageLimits } from "@shared/schema";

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

export function PackageSelection() {
  const { menuType, setMenuType, selectedPackage, setSelectedPackage, clearMenuItems, setStep } = useOrder();
  
  const { data: packages, isLoading } = useQuery<Package[]>({
    queryKey: [`/api/packages?menuType=${menuType}`],
    enabled: !!menuType,
  });

  const handleMenuTypeSelect = (type: MenuType) => {
    if (type !== menuType) {
      setMenuType(type);
      setSelectedPackage(null);
      clearMenuItems();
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
            variant={menuType === "brunch" ? "default" : "outline"}
            onClick={() => handleMenuTypeSelect("brunch")}
            className="min-w-[200px] gap-2"
            data-testid="button-brunch"
          >
            <Sun className="w-5 h-5" />
            Yacht Brunch
          </Button>
          
          <Button
            size="lg"
            variant={menuType === "dinner" ? "default" : "outline"}
            onClick={() => handleMenuTypeSelect("dinner")}
            className="min-w-[200px] gap-2"
            data-testid="button-dinner"
          >
            <Moon className="w-5 h-5" />
            Lunch & Dinner
          </Button>
        </div>
      </div>

      {/* Package Cards */}
      {menuType && (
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
    </div>
  );
}
