import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOrder } from "@/context/OrderContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  ChevronLeft, 
  CreditCard, 
  Lock, 
  AlertCircle,
  CheckCircle2,
  Loader2
} from "lucide-react";
import type { Order } from "@shared/schema";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function PaymentStep() {
  const { toast } = useToast();
  const [orderComplete, setOrderComplete] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  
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
    setStep,
    resetOrder
  } = useOrder();
  
  const treatsOnly = isTreatsOnlyOrder();

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const orderData = {
        fullName: guestInfo!.fullName,
        email: guestInfo!.email,
        phone: guestInfo!.phone,
        eventDate: guestInfo!.eventDate,
        numberOfGuests: guestInfo!.numberOfGuests,
        notes: guestInfo!.notes || null,
        packageId: selectedPackage?.id || null,
        selectedMenuItems: selectedMenuItems.map(item => item.id),
        selectedUpgradeId: selectedUpgrade?.id || null,
        selectedBeverages: selectedBeverages.map(({ beverage, quantity }) => ({
          id: beverage.id,
          quantity
        })),
        selectedElevatedTreats: selectedElevatedTreats.map(({ treat, quantity }) => ({
          id: treat.id,
          quantity
        })),
        subtotal: calculateSubtotal().toFixed(2),
        depositAmount: calculateDeposit().toFixed(2),
        remainingBalance: calculateRemainingBalance().toFixed(2),
        paymentStatus: "paid", // Simulated payment
        orderType: treatsOnly ? "treats_only" : "package",
      };
      
      const response = await apiRequest("POST", "/api/orders", orderData);
      return await response.json() as Order;
    },
    onSuccess: (order) => {
      setCompletedOrder(order);
      setOrderComplete(true);
      toast({
        title: "Order Confirmed!",
        description: "Your catering reservation has been placed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Order Failed",
        description: error.message || "There was an error processing your order. Please try again.",
        variant: "destructive",
      });
    },
  });

  // For treats-only orders, we only need guestInfo. For package orders, we need both.
  if (!treatsOnly && !selectedPackage) {
    return null;
  }
  if (!guestInfo) {
    return null;
  }

  const deposit = calculateDeposit();

  const handleBack = () => {
    setStep(4);
  };

  const handlePayDeposit = () => {
    createOrderMutation.mutate();
  };

  const handleNewOrder = () => {
    resetOrder();
  };

  // Order Complete View
  if (orderComplete && completedOrder) {
    return (
      <div className="space-y-8" data-testid="order-confirmation">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="font-serif text-3xl font-semibold">Thank You!</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Your reservation has been confirmed. We've sent a confirmation email to{" "}
            <span className="font-medium text-foreground">{guestInfo.email}</span>
          </p>
        </div>

        <Card className="max-w-xl mx-auto">
          <CardHeader>
            <CardTitle className="font-serif">Order Details</CardTitle>
            <CardDescription>
              Order #{completedOrder.orderNumber}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground uppercase">
                  {treatsOnly ? "Order Type" : "Package"}
                </p>
                <p className="font-medium">
                  {treatsOnly ? "Elevated Treats" : selectedPackage?.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Event Date</p>
                <p className="font-medium">
                  {new Date(guestInfo.eventDate + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
              {!treatsOnly && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Guests</p>
                  <p className="font-medium">{guestInfo.numberOfGuests}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground uppercase">
                  {treatsOnly ? "Amount Paid" : "Deposit Paid"}
                </p>
                <p className="font-medium text-green-600 dark:text-green-400">
                  {formatCurrency(Number(completedOrder.depositAmount))}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex justify-between text-sm">
                <span>Total</span>
                <span>{formatCurrency(Number(completedOrder.subtotal))}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>{treatsOnly ? "Paid" : "Deposit Paid"}</span>
                <span className="text-green-600 dark:text-green-400">
                  -{formatCurrency(Number(completedOrder.depositAmount))}
                </span>
              </div>
              {!treatsOnly && (
                <div className="flex justify-between font-medium mt-2 pt-2 border-t border-border">
                  <span>Remaining Balance</span>
                  <span>{formatCurrency(Number(completedOrder.remainingBalance))}</span>
                </div>
              )}
            </div>

            <div className="bg-muted/50 rounded-md p-4 text-sm">
              <p className="font-medium mb-1">What's Next?</p>
              <p className="text-muted-foreground">
                {treatsOnly 
                  ? "Your treats order is confirmed! We'll contact you soon to arrange delivery details."
                  : `Our chef will reach out to you within 24 hours to confirm and finalize your pre-order details. The remaining balance of ${formatCurrency(Number(completedOrder.remainingBalance))} will be due on the event day.`
                }
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Button onClick={handleNewOrder} variant="outline" data-testid="button-new-order">
            Start New Order
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="payment-step">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-3xl font-semibold">
          {treatsOnly ? "Complete Your Payment" : "Complete Your Deposit"}
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          {treatsOnly 
            ? "Elevated treats orders require full payment"
            : "Secure your reservation with a 50% deposit"
          }
        </p>
      </div>

      <div className="max-w-xl mx-auto space-y-6">
        {/* Payment Amount */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">
                {treatsOnly ? "Total Amount" : "Deposit Amount"}
              </p>
              <p className="text-4xl font-serif font-semibold text-primary" data-testid="text-deposit-amount">
                {formatCurrency(deposit)}
              </p>
              <p className="text-sm text-muted-foreground">
                {treatsOnly ? "Full payment" : "50% of total"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Notice */}
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Payment Integration Coming Soon</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Stripe payment integration is not yet configured. For now, clicking the button below will 
                  simulate a successful payment and create your order.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Badge */}
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Lock className="w-4 h-4" />
          <span>Secure, encrypted payment</span>
        </div>

        {/* Pay Button */}
        <Button 
          size="lg" 
          className="w-full gap-2"
          onClick={handlePayDeposit}
          disabled={createOrderMutation.isPending}
          data-testid="button-pay-deposit"
        >
          {createOrderMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="w-5 h-5" />
              {treatsOnly ? `Pay ${formatCurrency(deposit)}` : `Pay ${formatCurrency(deposit)} Deposit`}
            </>
          )}
        </Button>

        {/* Navigation */}
        <div className="flex justify-start pt-4">
          <Button 
            variant="ghost" 
            onClick={handleBack} 
            disabled={createOrderMutation.isPending}
            data-testid="button-back-to-quote"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Quote
          </Button>
        </div>
      </div>
    </div>
  );
}
