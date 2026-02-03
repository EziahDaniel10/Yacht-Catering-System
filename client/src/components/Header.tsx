import logoImage from "@/assets/logo.avif";

export function Header() {
  return (
    <header className="bg-card border-b border-border" data-testid="header">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src={logoImage} 
              alt="Chef B Meals Logo" 
              className="h-12 w-auto object-contain"
              data-testid="logo-image"
            />
            <div className="hidden sm:block">
              <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="logo-text">
                Chef B Meals
              </h1>
              <p className="text-xs text-muted-foreground tracking-wide uppercase">
                Yacht Catering
              </p>
            </div>
          </div>
          
          <div className="hidden sm:block text-right">
            <p className="text-sm text-muted-foreground">Elevated Comfort Catering</p>
            <p className="text-xs text-muted-foreground">Designed for Yacht & Luxury Experiences</p>
          </div>
        </div>
      </div>
    </header>
  );
}
