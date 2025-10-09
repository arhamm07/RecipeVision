import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { ChefHat, PictureInPicture, CookingPot, BrainCircuit, Check, Menu, Facebook, Twitter, Instagram, Sparkles, ArrowRight, Play, Shield, Zap, Clock } from 'lucide-react';
import { Ripple } from '@/components/magicui/ripple';
import { SheetHeader, SheetTitle } from '@/components/ui/sheet';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse" />
        
        <div className="relative border-b border-border/20 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto flex h-20 max-w-screen-2xl items-center justify-between px-4 md:px-6">
            <Link href="/" className="group flex items-center gap-3 relative">
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse-glow" />
                <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl border border-primary/20 backdrop-blur-sm group-hover:animate-glow transition-all duration-300">
                  <ChefHat className="h-6 w-6 text-primary group-hover:scale-110 transition-transform duration-300" />
                  <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-primary/60 animate-pulse" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl gradient-text-animate">
                  RecipeVision
                </span>
                <span className="text-xs text-muted-foreground/70 font-medium tracking-wide">
                  AI-Powered Cooking
                </span>
              </div>
          </Link>

            <div className="flex items-center gap-6">
              <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                <a 
                  href="#features" 
                  className="relative text-muted-foreground transition-all duration-300 hover:text-primary group"
                >
                  <span className="relative z-10">Features</span>
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-primary/60 group-hover:w-full transition-all duration-300" />
                </a>
                <a 
                  href="#about" 
                  className="relative text-muted-foreground transition-all duration-300 hover:text-primary group"
                >
                  <span className="relative z-10">About</span>
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-primary/60 group-hover:w-full transition-all duration-300" />
                </a>
              </nav>

              <div className="hidden h-8 w-px bg-gradient-to-b from-transparent via-border to-transparent md:block" />

              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  asChild 
                  className="hidden md:inline-flex relative overflow-hidden group hover:bg-primary/10 transition-all duration-300"
                >
                  <Link href="/login">
                    <span className="relative z-10">Login</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                </Button>
                
                <Button 
                  asChild 
                  className="relative overflow-hidden group shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:animate-glow"
                >
                  <Link href="/signup">
                    <span className="relative z-10">Sign Up</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
                  </Link>
                </Button>
                
                <Sheet>
                  <SheetTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="md:hidden relative overflow-hidden group border-border/50 hover:border-primary/50 transition-all duration-300 hover:animate-glow"
                    >
                      <Menu className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                      <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="bg-background/95 backdrop-blur-xl border-l border-border/20">
                    <SheetHeader>
                      <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    </SheetHeader>
                    <nav className="grid gap-6 text-lg font-medium mt-8">
                      <Link href="/" className="flex items-center gap-3 text-lg font-semibold mb-6 p-3 rounded-lg hover:bg-primary/10 transition-colors duration-300">
                        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg border border-primary/20">
                          <ChefHat className="h-5 w-5 text-primary" />
                        </div>
                        <span className="gradient-text-animate">
                          RecipeVision
                        </span>
                      </Link>
                      <a href="#features" className="text-muted-foreground hover:text-primary transition-colors duration-300 p-2 rounded-lg hover:bg-primary/5">
                        Features
                      </a>
                      <a href="#about" className="text-muted-foreground hover:text-primary transition-colors duration-300 p-2 rounded-lg hover:bg-primary/5">
                        About
                      </a>
                      <Separator className="my-4 bg-border/50" />
                      <Link href="/login" className="text-muted-foreground hover:text-primary transition-colors duration-300 p-2 rounded-lg hover:bg-primary/5">
                          Login
                      </Link>
                      <Button asChild className="mt-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:animate-glow">
                        <Link href="/signup">Sign Up</Link>
                      </Button>
                    </nav>
                  </SheetContent>
                </Sheet>
              </div>
              </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section id="hero" className="relative w-full py-16 md:py-24 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
            
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/20 via-primary/10 to-transparent animate-pulse" />
            
            <div className="absolute top-20 left-10 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-xl animate-float-slow morph-bg" />
            <div className="absolute top-32 right-20 w-20 h-20 bg-gradient-to-br from-primary/15 to-transparent rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute bottom-32 left-20 w-16 h-16 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-xl animate-float-slow" style={{ animationDelay: '4s' }} />
            <div className="absolute bottom-20 right-10 w-20 h-20 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-xl animate-float" style={{ animationDelay: '1s' }} />
            
            <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-lg animate-float" style={{ animationDelay: '3s' }} />
            <div className="absolute bottom-1/3 right-1/3 w-10 h-10 bg-gradient-to-br from-primary/8 to-transparent rounded-full blur-lg animate-float-slow" style={{ animationDelay: '5s' }} />
            
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(120,255,120,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(120,255,120,0.1)_1px,transparent_1px)] bg-[size:50px_50px] animate-pulse" />
            </div>
            
            <div className="particle w-2 h-2 top-1/4 left-1/3 animate-sparkle" style={{ animationDelay: '0s' }} />
            <div className="particle w-1.5 h-1.5 top-1/2 right-1/4 animate-sparkle" style={{ animationDelay: '1s' }} />
            <div className="particle w-1 h-1 bottom-1/4 left-1/2 animate-sparkle" style={{ animationDelay: '2s' }} />
            <div className="particle w-2.5 h-2.5 top-3/4 right-1/3 animate-sparkle" style={{ animationDelay: '3s' }} />
          </div>

          {/* Animated Ripple Background */}
          <Ripple className="opacity-20" />

          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="flex flex-col items-center text-center space-y-6 lg:space-y-8">
              
              <div className="space-y-4 animate-in fade-in slide-in-from-top-8 duration-1000 ease-out">
                <div className="relative">
                  <div className="absolute -top-6 -left-6 w-12 h-12 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-lg animate-pulse-glow" />
                  <div className="absolute -bottom-6 -right-6 w-10 h-10 bg-gradient-to-br from-primary/15 to-transparent rounded-full blur-lg animate-pulse-glow" style={{ animationDelay: '1s' }} />
                  <div className="absolute -top-3 -right-3 w-6 h-6 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-md animate-sparkle" style={{ animationDelay: '2s' }} />
                  
                  <h1 className="relative text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl">
                    <span className="block gradient-text-animate">
                      Snap a Pic,
                    </span>
                    <span className="block mt-2 bg-gradient-to-r from-primary via-primary/90 to-primary bg-clip-text text-transparent relative z-10">
                      Get a Recipe
                    </span>
              </h1>
                  
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full animate-pulse hero-glow" />
                </div>
              </div>

              <div className="animate-in fade-in slide-in-from-top-10 duration-1000 ease-out [animation-delay:0.3s]">
                <p className="max-w-[700px] mx-auto text-base md:text-lg lg:text-xl text-muted-foreground/90 leading-relaxed">
                  RecipeVision turns your food photos into delicious, easy-to-follow recipes. 
                  <span className="text-primary font-semibold"> From a single ingredient to a complex dish</span>, 
                  discover your next culinary masterpiece with the power of AI.
                </p>
              </div>

              <div className="animate-in fade-in slide-in-from-top-12 duration-1000 ease-out [animation-delay:0.6s] space-y-4">
                <div className="relative group">
                  <Button 
                    asChild 
                    size="lg" 
                    className="relative overflow-hidden text-base px-6 py-4 h-auto shadow-2xl shadow-primary/30 hover:shadow-3xl hover:shadow-primary/40 transition-all duration-500 hover:-translate-y-1 hover:scale-105 animate-glow hero-glow-hover"
                  >
                    <Link href="/signup">
                      <span className="relative z-10 flex items-center gap-2">
                        <ChefHat className="h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                        Get Started for Free
                        <Sparkles className="h-4 w-4 group-hover:scale-110 transition-transform duration-300 animate-sparkle" />
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
                    </Link>
                  </Button>
                  
                  <div className="absolute -top-3 -left-3 w-2 h-2 bg-primary/60 rounded-full animate-pulse" />
                  <div className="absolute -top-2 -right-4 w-1.5 h-1.5 bg-primary/40 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
                  <div className="absolute -bottom-2 -left-4 w-2 h-2 bg-primary/50 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
                  <div className="absolute -bottom-1 -right-3 w-1.5 h-1.5 bg-primary/30 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }} />
                </div>

                <div className="flex items-center justify-center gap-6 text-xs md:text-sm text-muted-foreground/70">
                  <div className="flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-pulse group-hover:animate-sparkle" />
                    <span className="group-hover:text-primary transition-colors duration-300">No credit card required</span>
                  </div>
                  <div className="w-px h-3 bg-border/50" />
                  <div className="flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-pulse group-hover:animate-sparkle" style={{ animationDelay: '0.5s' }} />
                    <span className="group-hover:text-primary transition-colors duration-300">Setup in 30 seconds</span>
                  </div>
                  <div className="w-px h-3 bg-border/50" />
                  <div className="flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-pulse group-hover:animate-sparkle" style={{ animationDelay: '1s' }} />
                    <span className="group-hover:text-primary transition-colors duration-300">AI-powered recipes</span>
                  </div>
                </div>
              </div>

              <div className="w-full max-w-5xl mx-auto pt-8 animate-in fade-in zoom-in-95 duration-1000 ease-out [animation-delay:0.9s]">
                <div className="relative group">
                  <div className="absolute -inset-3 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/30 rounded-2xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse-glow" />
                  <div className="absolute -inset-1.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl blur-xl opacity-60" />
                  
                  <div className="relative rounded-xl shadow-2xl shadow-primary/20 border border-border/20 overflow-hidden backdrop-blur-sm bg-background/50 hero-glow-hover">
                    <Image
                      src="/intro.png"
                      width={800}
                      height={600}
                      alt="Hero Image showcasing a delicious meal with recipe generation interface"
                      className="w-full max-h-[500px] mx-auto object-contain group-hover:scale-105 transition-transform duration-700"
                      data-ai-hint="delicious food with recipe interface"
                      priority
                      unoptimized
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    
                    <div className="absolute bottom-4 right-4 w-64 bg-background/95 backdrop-blur-xl rounded-lg border border-border/20 shadow-2xl shadow-primary/20 p-3 animate-float-slow">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md flex items-center justify-center">
                          <ChefHat className="h-3 w-3 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-xs">Generated Recipe</h3>
                          <p className="text-xs text-muted-foreground">AI Analysis Complete</p>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-1.5 bg-primary/20 rounded-full w-3/4 animate-pulse" />
                        <div className="h-1.5 bg-primary/15 rounded-full w-1/2 animate-pulse" style={{ animationDelay: '0.5s' }} />
                        <div className="h-1.5 bg-primary/10 rounded-full w-2/3 animate-pulse" style={{ animationDelay: '1s' }} />
                      </div>
                    </div>
                    
                    <div className="absolute top-4 left-4 w-10 h-10 bg-background/95 backdrop-blur-xl rounded-full border border-border/20 shadow-lg flex items-center justify-center animate-float" style={{ animationDelay: '2s' }}>
                      <PictureInPicture className="h-5 w-5 text-primary" />
                    </div>
                    
                    <div className="absolute top-1/2 left-3 w-6 h-6 bg-primary/20 rounded-full blur-sm animate-float" style={{ animationDelay: '3s' }} />
                    <div className="absolute bottom-1/3 right-3 w-5 h-5 bg-primary/15 rounded-full blur-sm animate-float-slow" style={{ animationDelay: '4s' }} />
                  </div>
                  
                  <div className="absolute -inset-6 rounded-2xl border border-primary/10 animate-pulse" />
                  <div className="absolute -inset-10 rounded-2xl border border-primary/5 animate-pulse" style={{ animationDelay: '1s' }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section Separator */}
        <div className="relative w-full py-8 md:py-12 lg:py-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-primary/5 to-background" />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="w-32 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary/40 rounded-full animate-pulse" />
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-primary/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Artistic Features Section with Enhanced Visual Effects */}
        <section id="features" className="relative w-full py-20 md:py-32 lg:py-40 overflow-hidden bg-gradient-to-br from-background via-card/30 to-background">
          {/* Animated Background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-card via-card to-background" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/5 via-primary/3 to-transparent" />
            
            {/* Floating geometric elements */}
            <div className="absolute top-10 left-1/4 w-32 h-32 bg-gradient-to-br from-primary/8 to-transparent rounded-full blur-2xl animate-float-slow" />
            <div className="absolute top-20 right-1/3 w-24 h-24 bg-gradient-to-br from-primary/6 to-transparent rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute bottom-20 left-1/3 w-28 h-28 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl animate-float-slow" style={{ animationDelay: '4s' }} />
            <div className="absolute bottom-10 right-1/4 w-20 h-20 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl animate-float" style={{ animationDelay: '1s' }} />
            
            {/* Grid pattern overlay */}
            <div className="absolute inset-0 opacity-3">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(120,255,120,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(120,255,120,0.05)_1px,transparent_1px)] bg-[size:60px_60px]" />
            </div>
          </div>

          <div className="container mx-auto px-4 md:px-6 relative z-10">
            {/* Enhanced Header */}
            <div className="flex flex-col items-center justify-center space-y-6 text-center mb-16">
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out">
                {/* Badge with enhanced styling */}
                <div className="relative inline-block">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-sm animate-pulse" />
                  <div className="relative rounded-full bg-gradient-to-r from-primary/15 to-primary/10 px-4 py-2 text-sm font-semibold text-primary border border-primary/20 backdrop-blur-sm">
                    ✨ Key Features
                  </div>
                </div>
                
                {/* Main heading with enhanced typography */}
                <div className="relative">
                  <h2 className="text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl bg-gradient-to-r from-foreground via-foreground to-primary/80 bg-clip-text text-transparent">
                    Simple as 1-2-3
                  </h2>
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full animate-pulse" />
                </div>
                
                {/* Enhanced subtitle */}
                <p className="max-w-[800px] mx-auto text-lg md:text-xl text-muted-foreground/90 leading-relaxed">
                  Our process is designed for simplicity and speed. Go from photo to feast in just a few clicks with our 
                  <span className="text-primary font-semibold"> AI-powered recipe generation</span>.
                </p>
              </div>
            </div>

            {/* Section Divider */}
            <div className="flex justify-center mb-16">
              <div className="relative">
                <div className="w-48 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-primary/40 rounded-full" />
              </div>
            </div>

            {/* Enhanced Features Grid */}
            <div className="mx-auto grid max-w-6xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:gap-16">
              
              {/* Feature 1: Upload Image */}
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex flex-col items-center text-center p-8 rounded-2xl transition-all duration-500 hover:bg-background/50 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-3 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out [animation-delay:0.2s] border border-border/20 backdrop-blur-sm">
                  
                  {/* Enhanced icon container */}
                  <div className="relative mb-8">
                    <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full blur-lg animate-pulse-glow" />
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                      <PictureInPicture className="h-12 w-12 text-primary group-hover:rotate-12 transition-transform duration-500" />
                    </div>
                    {/* Floating particles */}
                    <div className="absolute -top-2 -right-2 w-3 h-3 bg-primary/60 rounded-full animate-sparkle" />
                    <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary/40 rounded-full animate-sparkle" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 -right-3 w-2.5 h-2.5 bg-primary/30 rounded-full animate-sparkle" style={{ animationDelay: '2s' }} />
                  </div>
                  
                  <h3 className="mb-4 text-2xl font-bold bg-gradient-to-r from-foreground to-primary/80 bg-clip-text text-transparent">
                    Upload Your Image
                  </h3>
                  <p className="text-muted-foreground/90 leading-relaxed">
                    Snap a picture of your dish or ingredients. The clearer the photo, the better the recipe! Our AI works with any food image.
                  </p>
                  
                  {/* Decorative elements */}
                  <div className="absolute top-4 right-4 w-8 h-8 bg-primary/10 rounded-full blur-sm animate-float" />
                  <div className="absolute bottom-4 left-4 w-6 h-6 bg-primary/8 rounded-full blur-sm animate-float-slow" />
                  <div className="absolute top-1/2 left-2 w-4 h-4 bg-primary/5 rounded-full blur-sm animate-float" style={{ animationDelay: '1.5s' }} />
                </div>
              </div>

              {/* Feature 2: AI Magic */}
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/15 via-primary/8 to-primary/15 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex flex-col items-center text-center p-8 rounded-2xl transition-all duration-500 hover:bg-background/50 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-3 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out [animation-delay:0.4s] border border-border/20 backdrop-blur-sm">
                  
                  {/* Enhanced icon container */}
                  <div className="relative mb-8">
                    <div className="absolute -inset-4 bg-gradient-to-br from-primary/25 to-primary/15 rounded-full blur-lg animate-pulse-glow" />
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/25 backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                      <BrainCircuit className="h-12 w-12 text-primary group-hover:rotate-12 transition-transform duration-500" />
                    </div>
                    {/* Floating particles */}
                    <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary/70 rounded-full animate-sparkle" />
                    <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-primary/50 rounded-full animate-sparkle" style={{ animationDelay: '0.5s' }} />
                    <div className="absolute top-1/2 -right-2 w-2 h-2 bg-primary/40 rounded-full animate-sparkle" style={{ animationDelay: '1.5s' }} />
                  </div>
                  
                  <h3 className="mb-4 text-2xl font-bold bg-gradient-to-r from-foreground to-primary/80 bg-clip-text text-transparent">
                    AI Does The Magic
                  </h3>
                  <p className="text-muted-foreground/90 leading-relaxed">
                    Our advanced AI analyzes your image, identifies the food items, and crafts a unique recipe tailored to your ingredients.
                  </p>
                  
                  {/* Decorative elements */}
                  <div className="absolute top-4 right-4 w-8 h-8 bg-primary/12 rounded-full blur-sm animate-float" style={{ animationDelay: '1s' }} />
                  <div className="absolute bottom-4 left-4 w-6 h-6 bg-primary/10 rounded-full blur-sm animate-float-slow" style={{ animationDelay: '2s' }} />
                  <div className="absolute top-1/2 left-2 w-4 h-4 bg-primary/6 rounded-full blur-sm animate-float" style={{ animationDelay: '0.5s' }} />
                </div>
              </div>

              {/* Feature 3: Start Cooking */}
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex flex-col items-center text-center p-8 rounded-2xl transition-all duration-500 hover:bg-background/50 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-3 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out [animation-delay:0.6s] border border-border/20 backdrop-blur-sm">
                  
                  {/* Enhanced icon container */}
                  <div className="relative mb-8">
                    <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full blur-lg animate-pulse-glow" />
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                      <CookingPot className="h-12 w-12 text-primary group-hover:rotate-12 transition-transform duration-500" />
                    </div>
                    {/* Floating particles */}
                    <div className="absolute -top-2 -right-2 w-3 h-3 bg-primary/60 rounded-full animate-sparkle" />
                    <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary/40 rounded-full animate-sparkle" style={{ animationDelay: '1.5s' }} />
                    <div className="absolute top-1/2 -right-3 w-2.5 h-2.5 bg-primary/30 rounded-full animate-sparkle" style={{ animationDelay: '3s' }} />
                  </div>
                  
                  <h3 className="mb-4 text-2xl font-bold bg-gradient-to-r from-foreground to-primary/80 bg-clip-text text-transparent">
                    Start Cooking
                  </h3>
                  <p className="text-muted-foreground/90 leading-relaxed">
                    Receive a detailed recipe with ingredients and step-by-step instructions. Enjoy your meal with confidence!
                  </p>
                  
                  {/* Decorative elements */}
                  <div className="absolute top-4 right-4 w-8 h-8 bg-primary/10 rounded-full blur-sm animate-float" style={{ animationDelay: '2s' }} />
                  <div className="absolute bottom-4 left-4 w-6 h-6 bg-primary/8 rounded-full blur-sm animate-float-slow" style={{ animationDelay: '3s' }} />
                  <div className="absolute top-1/2 left-2 w-4 h-4 bg-primary/5 rounded-full blur-sm animate-float" style={{ animationDelay: '1s' }} />
                </div>
              </div>
            </div>

            {/* Bottom decorative element */}
            <div className="flex justify-center mt-16">
              <div className="relative">
                <div className="w-32 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full animate-pulse" />
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary/60 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        </section>

        {/* Section Separator */}
        <div className="relative w-full py-8 md:py-12 lg:py-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-primary/5 to-background" />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="w-32 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary/40 rounded-full animate-pulse" />
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-primary/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Artistic About Section with Enhanced Visual Effects */}
        <section id="about" className="relative w-full py-20 md:py-32 lg:py-40 overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
          {/* Animated Background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/3" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/8 via-primary/4 to-transparent" />
            
            {/* Floating geometric elements */}
            <div className="absolute top-1/4 left-1/6 w-40 h-40 bg-gradient-to-br from-primary/6 to-transparent rounded-full blur-3xl animate-float-slow" />
            <div className="absolute top-1/3 right-1/5 w-32 h-32 bg-gradient-to-br from-primary/8 to-transparent rounded-full blur-2xl animate-float" style={{ animationDelay: '3s' }} />
            <div className="absolute bottom-1/4 left-1/5 w-36 h-36 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '2s' }} />
            <div className="absolute bottom-1/3 right-1/6 w-28 h-28 bg-gradient-to-br from-primary/7 to-transparent rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }} />
            
            {/* Particle effects */}
            <div className="particle w-3 h-3 top-1/4 left-1/3 animate-sparkle" style={{ animationDelay: '0s' }} />
            <div className="particle w-2 h-2 top-1/2 right-1/4 animate-sparkle" style={{ animationDelay: '2s' }} />
            <div className="particle w-2.5 h-2.5 bottom-1/3 left-1/2 animate-sparkle" style={{ animationDelay: '4s' }} />
            <div className="particle w-1.5 h-1.5 bottom-1/4 right-1/3 animate-sparkle" style={{ animationDelay: '1s' }} />
          </div>

          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="grid gap-12 md:grid-cols-2 md:gap-20 lg:gap-32 items-center">
              
              {/* Enhanced Image Section */}
              <div className="relative group animate-in fade-in slide-in-from-left-12 duration-1000 ease-out">
                {/* Multiple layered glows */}
                <div className="absolute -inset-8 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-3xl blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse-glow" />
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/15 to-primary/8 rounded-2xl blur-2xl opacity-40" />
                
                {/* Main image container */}
                <div className="relative rounded-2xl shadow-2xl shadow-primary/20 border border-border/20 overflow-hidden backdrop-blur-sm bg-background/50 hero-glow-hover">
                <Image
                    src="/about_1.png"
                  width={400}
                  height={400}
                    alt="A passionate team collaborating in a modern kitchen with AI technology"
                    className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-700"
                    data-ai-hint="team kitchen collaboration"
                  />
                  
                  {/* Overlay with team collaboration mockup */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
                  
                  {/* Floating team elements */}
                  <div className="absolute top-6 left-6 w-16 h-16 bg-background/95 backdrop-blur-xl rounded-xl border border-border/20 shadow-lg flex items-center justify-center animate-float">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                      <ChefHat className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                  
                  <div className="absolute top-6 right-6 w-14 h-14 bg-background/95 backdrop-blur-xl rounded-xl border border-border/20 shadow-lg flex items-center justify-center animate-float" style={{ animationDelay: '1s' }}>
                    <div className="w-7 h-7 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                      <BrainCircuit className="h-3.5 w-3.5 text-primary" />
                    </div>
                  </div>
                  
                  <div className="absolute bottom-6 left-6 w-14 h-14 bg-background/95 backdrop-blur-xl rounded-xl border border-border/20 shadow-lg flex items-center justify-center animate-float" style={{ animationDelay: '2s' }}>
                    <div className="w-7 h-7 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                      <CookingPot className="h-3.5 w-3.5 text-primary" />
                    </div>
                  </div>
                  
                  {/* Additional floating elements */}
                  <div className="absolute top-1/3 left-4 w-8 h-8 bg-primary/20 rounded-full blur-sm animate-float" style={{ animationDelay: '3s' }} />
                  <div className="absolute bottom-1/3 right-4 w-6 h-6 bg-primary/15 rounded-full blur-sm animate-float-slow" style={{ animationDelay: '4s' }} />
                  <div className="absolute top-1/2 right-2 w-4 h-4 bg-primary/10 rounded-full blur-sm animate-float" style={{ animationDelay: '5s' }} />
                </div>
                
                {/* Decorative rings */}
                <div className="absolute -inset-8 rounded-3xl border border-primary/10 animate-pulse" />
                <div className="absolute -inset-12 rounded-3xl border border-primary/5 animate-pulse" style={{ animationDelay: '1s' }} />
                
                {/* Background decorative elements */}
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary/8 rounded-full blur-2xl animate-float-slow" />
                <div className="absolute -top-6 -left-6 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-float" />
              </div>
              
              {/* Enhanced Content Section */}
              <div className="space-y-8 text-center md:text-left animate-in fade-in slide-in-from-right-12 duration-1000 ease-out">
                
                {/* Enhanced badge */}
                <div className="relative inline-block">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-sm animate-pulse" />
                  <div className="relative rounded-full bg-gradient-to-r from-primary/15 to-primary/10 px-4 py-2 text-sm font-semibold text-primary border border-primary/20 backdrop-blur-sm">
                    🚀 Our Story
                  </div>
                </div>
                
                {/* Enhanced heading */}
                <div className="relative">
                  <h2 className="text-4xl font-black tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
                    Where Passion 
                    <span className="block mt-2 bg-gradient-to-r from-primary via-primary/90 to-primary bg-clip-text text-transparent">
                      Meets Technology
                    </span>
                </h2>
                  <div className="absolute -bottom-3 left-0 w-32 h-1 bg-gradient-to-r from-primary to-transparent rounded-full animate-pulse" />
                </div>
                
                {/* Section Divider */}
                <div className="flex md:justify-start justify-center">
                  <div className="relative">
                    <div className="w-32 h-px bg-gradient-to-r from-primary/30 to-transparent" />
                    <div className="absolute -top-1 left-0 w-2 h-2 bg-primary/50 rounded-full" />
                  </div>
                </div>
                
                {/* Enhanced content with better typography */}
                <div className="space-y-6">
                  <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground/90 leading-relaxed">
                    RecipeVision began as a <span className="text-primary font-semibold">spark of an idea</span> between food lovers and tech innovators. We're on a mission to demystify cooking and make it an accessible, joyful experience for everyone, from the curious novice to the seasoned chef.
                  </p>
                  <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground/90 leading-relaxed">
                    We believe technology should <span className="text-primary font-semibold">empower creativity</span>. By blending advanced AI with a passion for gastronomy, we're building a tool that doesn't just give you instructions—it inspires your next culinary adventure.
                  </p>
                </div>
                
                {/* Enhanced stats or highlights */}
                <div className="grid grid-cols-2 gap-6 pt-6">
                  <div className="text-center p-4 rounded-xl bg-background/50 border border-border/20 backdrop-blur-sm">
                    <div className="text-2xl font-bold text-primary mb-1">10K+</div>
                    <div className="text-sm text-muted-foreground">Recipes Generated</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-background/50 border border-border/20 backdrop-blur-sm">
                    <div className="text-2xl font-bold text-primary mb-1">99%</div>
                    <div className="text-sm text-muted-foreground">Accuracy Rate</div>
                  </div>
                </div>
                
                {/* Floating decorative elements */}
                <div className="absolute top-1/4 right-4 w-8 h-8 bg-primary/10 rounded-full blur-sm animate-float" />
                <div className="absolute bottom-1/4 right-8 w-6 h-6 bg-primary/8 rounded-full blur-sm animate-float-slow" />
                <div className="absolute top-1/2 right-2 w-4 h-4 bg-primary/5 rounded-full blur-sm animate-float" style={{ animationDelay: '2s' }} />
              </div>
            </div>
          </div>
        </section>

        {/* Section Separator */}
        <div className="relative w-full py-8 md:py-12 lg:py-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-primary/5 to-background" />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="w-32 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary/40 rounded-full animate-pulse" />
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-primary/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Artistic Pricing Section with Enhanced Visual Effects */}
        {/* <section id="pricing" className="relative w-full py-20 md:py-32 lg:py-40 overflow-hidden bg-gradient-to-br from-card/20 via-background to-card/20">
          ...
        </section> */}

        <section id="cta" className="relative w-full py-16 md:py-24 lg:py-32 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/3" />
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
            <div className="absolute top-20 right-20 w-40 h-40 bg-gradient-to-bl from-primary/15 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
            <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-gradient-to-tr from-primary/25 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />
            <div className="absolute bottom-10 right-1/3 w-36 h-36 bg-gradient-to-tl from-primary/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '7s', animationDelay: '0.5s' }} />
          </div>

          {/* Floating geometric shapes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/6 w-8 h-8 border border-primary/20 rounded-lg rotate-45 animate-float" style={{ animationDuration: '8s' }} />
            <div className="absolute top-1/3 right-1/5 w-6 h-6 bg-primary/10 rounded-full animate-float-slow" style={{ animationDuration: '10s', animationDelay: '1s' }} />
            <div className="absolute bottom-1/4 left-1/3 w-4 h-4 border border-primary/15 rotate-12 animate-float" style={{ animationDuration: '12s', animationDelay: '2s' }} />
            <div className="absolute bottom-1/3 right-1/4 w-10 h-10 bg-gradient-to-br from-primary/8 to-transparent rounded-lg animate-float-slow" style={{ animationDuration: '9s', animationDelay: '0.5s' }} />
            <div className="absolute top-1/2 left-1/8 w-3 h-3 bg-primary/20 rounded-full animate-sparkle" style={{ animationDelay: '3s' }} />
            <div className="absolute top-2/3 right-1/6 w-5 h-5 border border-primary/12 rotate-45 animate-float" style={{ animationDuration: '11s', animationDelay: '1.5s' }} />
          </div>

          <div className="container relative mx-auto px-4 md:px-6">
            <div className="relative overflow-hidden flex flex-col items-center justify-center space-y-8 text-center p-8 md:p-16 lg:p-20 rounded-3xl">
              
              {/* Glassmorphic background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-background/80 backdrop-blur-xl border border-primary/20 rounded-3xl shadow-2xl shadow-primary/10" />
              
              {/* Animated border glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/30 rounded-3xl blur-xl animate-pulse opacity-50" style={{ animationDuration: '3s' }} />
              
              {/* Content container with glassmorphism */}
              <div className="relative z-10 space-y-8">
                {/* Main heading with enhanced typography */}
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out">
                    <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                      Ready to Start Your
                    </span>
                    <br />
                    <span className="bg-gradient-to-r from-primary via-foreground to-primary bg-clip-text text-transparent animate-pulse" style={{ animationDuration: '2s' }}>
                      Culinary Adventure?
                    </span>
                  </h2>
                  
                  {/* Decorative line */}
                  <div className="flex justify-center">
                    <div className="relative">
                      <div className="w-24 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full" />
                      <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-primary rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>

                {/* Enhanced description */}
                <p className="max-w-[700px] text-lg md:text-xl lg:text-2xl text-muted-foreground/90 leading-relaxed animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out [animation-delay:0.3s]">
                  Don't let another <span className="text-primary font-semibold">amazing meal idea</span> slip away. 
                  Join <span className="font-bold text-foreground">RecipeVision</span> today and transform your 
                  <span className="text-primary font-semibold"> food photos into culinary masterpieces</span>.
                </p>

                {/* Enhanced CTA buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out [animation-delay:0.6s]">
                  {/* Primary CTA Button */}
                  <Button asChild size="lg" className="relative group overflow-hidden px-8 py-4 text-lg font-bold bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary hover:to-primary shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
                    <Link href="/signup">
                      <span className="relative z-10 flex items-center gap-3">
                        <Sparkles className="h-5 w-5 animate-pulse" />
                        Start Creating Now
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
                    </Link>
                  </Button>

                  {/* Secondary CTA Button */}
                  <Button asChild size="lg" variant="outline" className="relative group overflow-hidden px-8 py-4 text-lg font-semibold border-2 border-primary/30 hover:border-primary/50 bg-background/50 backdrop-blur-sm shadow-xl hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
                    <Link href="/login">
                      <span className="relative z-10 flex items-center gap-3">
                        <Play className="h-5 w-5" />
                        Watch Demo
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </Link>
                </Button>
                </div>

                {/* Trust indicators */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4 animate-in fade-in slide-in-from-bottom-14 duration-1000 ease-out [animation-delay:0.9s]">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground/80">
                    <Shield className="h-4 w-4 text-primary" />
                    <span>Free Forever Plan</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground/80">
                    <Zap className="h-4 w-4 text-primary" />
                    <span>No Credit Card Required</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground/80">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>Setup in 2 Minutes</span>
                  </div>
                </div>
              </div>

              {/* Floating decorative elements around content */}
              <div className="absolute top-8 right-8 w-16 h-16 bg-primary/10 rounded-full blur-xl animate-float" style={{ animationDuration: '8s' }} />
              <div className="absolute bottom-8 left-8 w-12 h-12 bg-primary/8 rounded-full blur-lg animate-float-slow" style={{ animationDuration: '10s' }} />
              <div className="absolute top-1/2 left-4 w-8 h-8 bg-primary/6 rounded-full blur-md animate-float" style={{ animationDelay: '2s' }} />
              <div className="absolute top-1/3 right-4 w-6 h-6 bg-primary/5 rounded-full blur-sm animate-sparkle" style={{ animationDelay: '1s' }} />
            </div>
          </div>
        </section>
      </main>
      <footer className="w-full border-t border-border/40 bg-background/95">
        <div className="container mx-auto px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <ChefHat className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">RecipeVision</span>
            </div>
            <p className="text-sm text-muted-foreground order-last md:order-none">
              &copy; 2025 RecipeVision. All rights reserved.
            </p>
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link href="#" className="text-muted-foreground transition-colors hover:text-primary">
                Terms
              </Link>
              <Link href="#" className="text-muted-foreground transition-colors hover:text-primary">
                Privacy
              </Link>
              <div className="flex items-center gap-4">
                  <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Facebook</span><Facebook className="h-5 w-5" /></Link>
                  <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Twitter</span><Twitter className="h-5 w-5" /></Link>
                  <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Instagram</span><Instagram className="h-5 w-5" /></Link>
              </div>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
