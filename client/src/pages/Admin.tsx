import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Order, Package } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  CheckCircle,
  Clock,
  Users,
  Calendar,
  Mail,
  Phone,
  ArrowLeft,
  Package as PackageIcon,
  DollarSign,
  Loader2,
  ChefHat,
  CakeSlice,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(amount: string | number) {
  return `$${Number(amount).toFixed(2)}`;
}

export default function Admin() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "confirmed">("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: packages = [] } = useQuery<Package[]>({
    queryKey: ["/api/packages"],
  });

  const confirmMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const res = await apiRequest("POST", `/api/orders/${orderId}/confirm`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order Confirmed",
        description: "Confirmation email sent to the guest.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Confirmation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getPackageName = (packageId: string | null) => {
    if (!packageId) return "Treats Only";
    const pkg = packages.find((p) => p.id === packageId);
    return pkg?.name || "Unknown Package";
  };

  const filteredOrders = orders
    .filter((order) => {
      if (filterStatus !== "all" && order.confirmationStatus !== filterStatus) return false;
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
          order.fullName.toLowerCase().includes(search) ||
          order.orderNumber.toLowerCase().includes(search) ||
          order.email.toLowerCase().includes(search)
        );
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const pendingCount = orders.filter((o) => o.confirmationStatus === "pending").length;
  const confirmedCount = orders.filter((o) => o.confirmationStatus === "confirmed").length;
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.depositAmount), 0);

  if (ordersLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" data-testid="admin-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" data-testid="link-back-home">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Site
                </Button>
              </Link>
              <div>
                <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-admin-title">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">Chef B Meals - Order Management</p>
              </div>
            </div>
            <ChefHat className="h-8 w-8 text-primary" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card data-testid="card-stat-total-orders">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-3xl font-bold font-serif text-foreground">{orders.length}</p>
                </div>
                <PackageIcon className="h-10 w-10 text-primary/30" />
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-pending">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Confirmation</p>
                  <p className="text-3xl font-bold font-serif text-orange-600">{pendingCount}</p>
                </div>
                <Clock className="h-10 w-10 text-orange-200" />
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-revenue">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Deposits Collected</p>
                  <p className="text-3xl font-bold font-serif text-emerald-600">{formatCurrency(totalRevenue)}</p>
                </div>
                <DollarSign className="h-10 w-10 text-emerald-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or order number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-orders"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("all")}
              data-testid="button-filter-all"
            >
              All ({orders.length})
            </Button>
            <Button
              variant={filterStatus === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("pending")}
              data-testid="button-filter-pending"
            >
              Pending ({pendingCount})
            </Button>
            <Button
              variant={filterStatus === "confirmed" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("confirmed")}
              data-testid="button-filter-confirmed"
            >
              Confirmed ({confirmedCount})
            </Button>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <CakeSlice className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg" data-testid="text-no-orders">
                {orders.length === 0 ? "No orders yet" : "No orders match your filters"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const isPending = order.confirmationStatus === "pending";
              const isConfirming = confirmMutation.isPending && confirmMutation.variables === order.id;

              return (
                <Card
                  key={order.id}
                  className={`transition-all cursor-pointer ${isPending ? "border-orange-200" : "border-emerald-200"}`}
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                  data-testid={`card-order-${order.id}`}
                >
                  <CardContent className="py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className={`p-2 rounded-full shrink-0 ${isPending ? "bg-orange-100 text-orange-600" : "bg-emerald-100 text-emerald-600"}`}>
                          {isPending ? <Clock className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-foreground truncate" data-testid={`text-order-name-${order.id}`}>
                              {order.fullName}
                            </span>
                            <Badge variant={isPending ? "outline" : "default"} className={isPending ? "border-orange-300 text-orange-700" : ""} data-testid={`badge-status-${order.id}`}>
                              {order.confirmationStatus === "confirmed" ? "Confirmed" : "Pending"}
                            </Badge>
                            <Badge variant="outline" className="text-xs" data-testid={`badge-type-${order.id}`}>
                              {order.orderType === "treats_only" ? "Treats Only" : "Package"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-0.5" data-testid={`text-order-number-${order.id}`}>
                            {order.orderNumber} &middot; {getPackageName(order.packageId)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className="font-semibold text-foreground" data-testid={`text-order-total-${order.id}`}>{formatCurrency(order.subtotal)}</p>
                          <p className="text-xs text-muted-foreground">{order.numberOfGuests} guests &middot; {order.eventDate}</p>
                        </div>
                        {isPending && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmMutation.mutate(order.id);
                            }}
                            disabled={isConfirming}
                            data-testid={`button-confirm-${order.id}`}
                          >
                            {isConfirming ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Mail className="h-4 w-4 mr-2" />
                            )}
                            Confirm Order
                          </Button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid={`details-order-${order.id}`}>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                            <Mail className="h-3 w-3" /> Email
                          </p>
                          <p className="text-sm font-medium truncate">{order.email}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                            <Phone className="h-3 w-3" /> Phone
                          </p>
                          <p className="text-sm font-medium">{order.phone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> Event Date
                          </p>
                          <p className="text-sm font-medium">{order.eventDate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                            <Users className="h-3 w-3" /> Guests
                          </p>
                          <p className="text-sm font-medium">{order.numberOfGuests}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Deposit Paid</p>
                          <p className="text-sm font-semibold text-emerald-600">{formatCurrency(order.depositAmount)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Remaining Balance</p>
                          <p className="text-sm font-semibold text-orange-600">
                            {Number(order.remainingBalance) > 0 ? formatCurrency(order.remainingBalance) : "Paid in Full"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Order Placed</p>
                          <p className="text-sm font-medium">{formatDate(order.createdAt.toString())}</p>
                        </div>
                        {order.confirmedAt && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Confirmed</p>
                            <p className="text-sm font-medium">{formatDate(order.confirmedAt.toString())}</p>
                          </div>
                        )}
                        {order.notes && (
                          <div className="sm:col-span-2 lg:col-span-4">
                            <p className="text-xs text-muted-foreground mb-1">Special Notes</p>
                            <p className="text-sm bg-muted/50 rounded-md p-2">{order.notes}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
