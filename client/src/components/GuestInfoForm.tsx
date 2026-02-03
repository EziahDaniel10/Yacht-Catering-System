import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useOrder } from "@/context/OrderContext";
import { ChevronLeft, Calendar, Users, Mail, Phone, User, FileText } from "lucide-react";
import { guestInfoSchema, type GuestInfo } from "@shared/schema";

export function GuestInfoForm() {
  const { guestInfo, setGuestInfo, setStep, numberOfGuests, setNumberOfGuests, isTreatsOnlyOrder, selectedPackage } = useOrder();
  
  const form = useForm<GuestInfo>({
    resolver: zodResolver(guestInfoSchema),
    defaultValues: guestInfo || {
      fullName: "",
      email: "",
      phone: "",
      eventDate: "",
      numberOfGuests: numberOfGuests,
      notes: "",
    },
  });

  const onSubmit = (data: GuestInfo) => {
    setGuestInfo(data);
    setNumberOfGuests(data.numberOfGuests);
    setStep(4);
  };

  const handleBack = () => {
    // For treats-only orders, go back to step 1 (package selection with treats tab)
    // For package orders, go back to step 2 (menu selection)
    if (isTreatsOnlyOrder() || !selectedPackage) {
      setStep(1);
    } else {
      setStep(2);
    }
  };

  // Get tomorrow's date as min date for event
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="space-y-8" data-testid="guest-info-form">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-3xl font-semibold">Event Details</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Tell us about your yacht charter so we can prepare the perfect experience
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-serif">Reservation Information</CardTitle>
          <CardDescription>
            All fields marked with * are required
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Full Name */}
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Full Name *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your full name" 
                        {...field} 
                        data-testid="input-fullname"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email & Phone Row */}
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email Address *
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="your@email.com" 
                          {...field}
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number *
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="tel"
                          placeholder="(555) 123-4567" 
                          {...field}
                          data-testid="input-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Event Date & Guests Row */}
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="eventDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Event Date *
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="date"
                          min={minDate}
                          {...field}
                          data-testid="input-eventdate"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="numberOfGuests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Number of Guests *
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min={1}
                          max={200}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                          data-testid="input-guests"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Notes / Allergies */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Special Requests / Allergies
                    </FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Let us know about any dietary restrictions, allergies, or special requests..."
                        className="resize-none min-h-[100px]"
                        {...field}
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Navigation */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={handleBack}
                  data-testid="button-back-to-menu"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back to Menu
                </Button>
                
                <Button type="submit" data-testid="button-review-quote">
                  Review Your Quote
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
