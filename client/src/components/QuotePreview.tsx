import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useOrder } from "@/context/OrderContext";
import { 
  ChevronLeft, 
  Calendar, 
  Users, 
  Mail, 
  Phone, 
  User,
  ChefHat,
  Sparkles,
  Wine,
  Cookie,
  CreditCard,
  FileText,
  Check
} from "lucide-react";
import type { PackageLimits } from "@shared/schema";
import { getCategoryDisplayName } from "@/lib/menu-data";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function formatDate(dateString: string): string {
  return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function QuotePreview() {
  const { 
    selectedPackage, 
    selectedMenuItems, 
    selectedUpgrade, 
    selectedBeverages,
    selectedElevatedTreats,
    guestInfo,
    calculateSubtotal,
    calculateDeposit,
    calculateRemainingBalance,
    isTreatsOnlyOrder,
    setStep
  } = useOrder();

  const treatsOnly = isTreatsOnlyOrder();
  
  // For treats-only orders, we only need guestInfo (no package required)
  if (!treatsOnly && !selectedPackage) {
    return null;
  }
  
  if (!guestInfo) {
    return null;
  }

  const limits = selectedPackage?.limits as PackageLimits | undefined;
  const categories = ['small_bites', 'proteins', 'sides', 'sweets', 'desserts'];
  
  const itemsByCategory: Record<string, typeof selectedMenuItems> = {};
  selectedMenuItems.forEach(item => {
    if (!itemsByCategory[item.category]) {
      itemsByCategory[item.category] = [];
    }
    itemsByCategory[item.category].push(item);
  });

  const subtotal = calculateSubtotal();
  const deposit = calculateDeposit();
  const remaining = calculateRemainingBalance();

  const handleBack = () => {
    setStep(3);
  };

  const handleProceedToPayment = () => {
    setStep(5);
  };

  return (
    <div className="space-y-8" data-testid="quote-preview">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-3xl font-semibold">Review Your Quote</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Please review your selections before proceeding to payment
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Guest Information */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Guest Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Name</p>
                <p className="font-medium" data-testid="text-guest-name">{guestInfo.fullName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                <p className="font-medium flex items-center gap-1" data-testid="text-guest-email">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  {guestInfo.email}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Phone</p>
                <p className="font-medium flex items-center gap-1" data-testid="text-guest-phone">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  {guestInfo.phone}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Event Date</p>
                <p className="font-medium flex items-center gap-1" data-testid="text-event-date">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  {formatDate(guestInfo.eventDate)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Number of Guests</p>
                <p className="font-medium flex items-center gap-1" data-testid="text-guest-count">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  {guestInfo.numberOfGuests} guests
                </p>
              </div>
              {guestInfo.notes && (
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Special Requests</p>
                  <p className="text-sm text-muted-foreground flex items-start gap-1">
                    <FileText className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    {guestInfo.notes}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Package & Menu - Only show for package orders */}
        {selectedPackage && (
          <Card>
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-primary" />
                Selected Package
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-lg" data-testid="text-package-name">{selectedPackage.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedPackage.description}</p>
                </div>
                <Badge variant="outline" className="text-base">
                  {formatCurrency(Number(selectedPackage.pricePerPerson))}/person
                </Badge>
              </div>

              <Separator />

              {/* Menu Items by Category */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                  Menu Selections
                </h4>
                {categories.map(cat => {
                  const items = itemsByCategory[cat];
                  if (!items || items.length === 0) return null;
                  return (
                    <div key={cat} className="space-y-2">
                      <p className="text-sm font-medium">{getCategoryDisplayName(cat)}</p>
                      <div className="flex flex-wrap gap-2">
                        {items.map(item => (
                          <Badge key={item.id} variant="secondary" className="font-normal">
                            <Check className="w-3 h-3 mr-1" />
                            {item.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Upgrade */}
              {selectedUpgrade && (
                <>
                  <Separator />
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <h4 className="font-medium">{selectedUpgrade.name}</h4>
                        <p className="text-sm text-muted-foreground">{selectedUpgrade.description}</p>
                        <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                          {(selectedUpgrade.items as string[]).map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1">
                              <span className="text-primary">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <Badge variant="outline">
                      +{formatCurrency(Number(selectedUpgrade.pricePerPerson))}/person
                    </Badge>
                  </div>
                </>
              )}

              {/* Beverages */}
              {selectedBeverages.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Wine className="w-5 h-5 text-primary" />
                      <h4 className="font-medium">Wine & Cocktails</h4>
                    </div>
                    <div className="space-y-2">
                      {selectedBeverages.map(({ beverage, quantity }) => (
                        <div key={beverage.id} className="flex items-center justify-between text-sm">
                          <span>
                            {beverage.name} x {quantity} {beverage.unit}{quantity > 1 ? 's' : ''}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(Number(beverage.price) * quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Elevated Treats - within package */}
              {selectedElevatedTreats.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Cookie className="w-5 h-5 text-primary" />
                      <h4 className="font-medium">Elevated Treats</h4>
                    </div>
                    <div className="space-y-2">
                      {selectedElevatedTreats.map(({ treat, quantity }) => (
                        <div key={treat.id} className="flex items-center justify-between text-sm">
                          <span>
                            {treat.name} x {quantity}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(Number(treat.pricePerItem) * quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Treats Only Order */}
        {treatsOnly && (
          <Card>
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Cookie className="w-5 h-5 text-primary" />
                Elevated Treats Order
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {selectedElevatedTreats.map(({ treat, quantity }) => (
                  <div key={treat.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{treat.name}</p>
                      <p className="text-sm text-muted-foreground">{treat.description}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">
                        {formatCurrency(Number(treat.pricePerItem))} each
                      </Badge>
                      <p className="text-sm font-medium">
                        Qty: {quantity} = {formatCurrency(Number(treat.pricePerItem) * quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pricing Summary */}
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              Quote Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {/* Package pricing - only for package orders */}
              {selectedPackage && (
                <div className="flex justify-between text-sm">
                  <span>
                    {selectedPackage.name} ({formatCurrency(Number(selectedPackage.pricePerPerson))} × {guestInfo.numberOfGuests} guests)
                  </span>
                  <span>{formatCurrency(Number(selectedPackage.pricePerPerson) * guestInfo.numberOfGuests)}</span>
                </div>
              )}
              
              {selectedUpgrade && (
                <div className="flex justify-between text-sm">
                  <span>
                    {selectedUpgrade.name} ({formatCurrency(Number(selectedUpgrade.pricePerPerson))} × {guestInfo.numberOfGuests} guests)
                  </span>
                  <span>{formatCurrency(Number(selectedUpgrade.pricePerPerson) * guestInfo.numberOfGuests)}</span>
                </div>
              )}
              
              {selectedBeverages.map(({ beverage, quantity }) => (
                <div key={beverage.id} className="flex justify-between text-sm">
                  <span>{beverage.name} × {quantity}</span>
                  <span>{formatCurrency(Number(beverage.price) * quantity)}</span>
                </div>
              ))}
              
              {selectedElevatedTreats.map(({ treat, quantity }) => (
                <div key={treat.id} className="flex justify-between text-sm">
                  <span>{treat.name} × {quantity}</span>
                  <span>{formatCurrency(Number(treat.pricePerItem) * quantity)}</span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between font-medium">
                <span>Subtotal</span>
                <span data-testid="text-subtotal">{formatCurrency(subtotal)}</span>
              </div>
            </div>

            <Separator />

            {/* Payment display - different for treats-only vs package orders */}
            {treatsOnly ? (
              <div className="bg-primary/10 -mx-6 px-6 py-4 rounded-md space-y-2">
                <div className="flex justify-between text-lg font-semibold text-primary">
                  <span>Full Payment Due Today</span>
                  <span data-testid="text-deposit">{formatCurrency(deposit)}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Elevated treats orders require full payment at checkout
                </p>
              </div>
            ) : (
              <div className="bg-primary/10 -mx-6 px-6 py-4 rounded-md space-y-2">
                <div className="flex justify-between text-lg font-semibold text-primary">
                  <span>50% Deposit Due Today</span>
                  <span data-testid="text-deposit">{formatCurrency(deposit)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Remaining Balance (due on event day)</span>
                  <span data-testid="text-remaining">{formatCurrency(remaining)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Important Notice */}
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground text-center">
              By proceeding to payment, you agree to our catering terms. 
              Our chef will reach out to you within 24 hours to confirm and finalize your pre-order.
            </p>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" onClick={handleBack} data-testid="button-back-to-details">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Details
          </Button>
          
          <Button size="lg" onClick={handleProceedToPayment} data-testid="button-proceed-payment">
            Proceed to Payment
          </Button>
        </div>
      </div>
    </div>
  );
}
