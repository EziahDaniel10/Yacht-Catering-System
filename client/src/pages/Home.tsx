import { Header } from "@/components/Header";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { PackageSelection } from "@/components/PackageSelection";
import { MenuSelection } from "@/components/MenuSelection";
import { GuestInfoForm } from "@/components/GuestInfoForm";
import { QuotePreview } from "@/components/QuotePreview";
import { PaymentStep } from "@/components/PaymentStep";
import { OrderSummary } from "@/components/OrderSummary";
import { useOrder } from "@/context/OrderContext";
import { Anchor } from "lucide-react";

function HeroSection() {
  return (
    <div className="relative bg-gradient-to-b from-primary/10 to-background py-16 px-4 overflow-hidden">
      {/* Decorative waves */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path 
            fill="currentColor" 
            d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </svg>
      </div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 mb-4">
          <Anchor className="w-6 h-6 text-primary" />
          <span className="text-sm font-medium text-primary uppercase tracking-wider">
            Luxury Yacht Catering
          </span>
        </div>
        
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mb-4">
          Elevated Comfort for Your
          <span className="block text-primary">Yacht Experience</span>
        </h1>
        
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Soul & Creole touches designed for the water. Pre-order your gourmet catering 
          package and let Chef B handle the rest.
        </p>
        
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>Fresh, Local Ingredients</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>Designed for Yacht Service</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>Personalized Experience</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepContent() {
  const { step } = useOrder();
  
  switch (step) {
    case 1:
      return <PackageSelection />;
    case 2:
      return <MenuSelection />;
    case 3:
      return <GuestInfoForm />;
    case 4:
      return <QuotePreview />;
    case 5:
      return <PaymentStep />;
    default:
      return <PackageSelection />;
  }
}

export default function Home() {
  const { step, selectedPackage } = useOrder();
  
  const showSummary = selectedPackage && step >= 1 && step <= 4;
  
  return (
    <div className="min-h-screen flex flex-col bg-background" data-testid="home-page">
      <Header />
      
      {step === 1 && <HeroSection />}
      
      <ProgressIndicator currentStep={step} />
      
      <main className="flex-1 px-4 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className={`${showSummary ? 'lg:grid lg:grid-cols-[1fr,320px] lg:gap-8' : ''}`}>
            <div className="max-w-4xl mx-auto lg:mx-0 lg:max-w-none">
              <StepContent />
            </div>
            
            {showSummary && (
              <div className="hidden lg:block mt-8 lg:mt-0">
                <OrderSummary />
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>Chef B Meals | Elevated Comfort Catering</p>
          <p>Designed for Yacht & Luxury Experiences</p>
          <a 
            href="https://www.chefbmeals.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
            data-testid="link-website"
          >
            chefbmeals.com
          </a>
        </div>
      </footer>
    </div>
  );
}
