import { ChefHat, PlusCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';

type HeaderProps = {
  onNewRecipe: () => void;
};

export function Header({ onNewRecipe }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 w-full">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse" />
      
      {/* Glassmorphism header */}
      <div className="relative border-b border-border/20 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-20 items-center gap-4 px-4 md:px-6">
          <SidebarTrigger className="md:hidden relative overflow-hidden group hover:bg-primary/10 transition-all duration-300 rounded-lg p-2" />
          
          {/* Logo with enhanced styling */}
          <div className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse-glow" />
              <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl border border-primary/20 backdrop-blur-sm group-hover:animate-glow transition-all duration-300">
                <ChefHat className="h-5 w-5 text-primary group-hover:scale-110 transition-transform duration-300" />
                <Sparkles className="absolute -top-1 -right-1 h-2.5 w-2.5 text-primary/60 animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold gradient-text-animate tracking-tight">
                RecipeVision
              </h1>
              <span className="text-xs text-muted-foreground/70 font-medium tracking-wide">
                AI-Powered Cooking
              </span>
            </div>
          </div>
          {/* New Recipe Button with enhanced styling */}
          <div className="ml-auto">
            <Button 
              onClick={onNewRecipe}
              className="relative overflow-hidden group shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:animate-glow"
            >
              <PlusCircle className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10">New Recipe</span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
