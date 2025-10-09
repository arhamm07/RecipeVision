'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChefHat, Sparkles, Eye, EyeOff, Mail, Lock, User, ArrowLeft, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { registerAPI } from '@/lib/api';

export default function SignupPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState<string | null>(null);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await registerAPI(formData.email, formData.password);
            router.push('/login');
        } catch (err: any) {
            setError(err.message || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    }

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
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

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="flex flex-col items-center w-full max-w-md">
          {/* Enhanced Logo */}
          <Link href="/" className="group flex items-center justify-center mb-8 animate-in fade-in slide-in-from-top-8 duration-1000 ease-out">
            <div className="relative">
              <div className="absolute -inset-3 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse-glow" />
              <div className="relative flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl border border-primary/20 backdrop-blur-sm group-hover:animate-glow transition-all duration-300">
                <ChefHat className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-primary/60 animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col ml-4">
              <span className="font-bold text-3xl gradient-text-animate">
                RecipeVision
              </span>
              <span className="text-sm text-muted-foreground/70 font-medium tracking-wide">
                Join the culinary revolution
              </span>
            </div>
          </Link>

          {/* Enhanced Card */}
          <Card className="w-full relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out [animation-delay:0.2s]">
            {/* Glassmorphic background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-background/80 backdrop-blur-xl border border-primary/20 rounded-xl shadow-2xl shadow-primary/10" />
            
            {/* Animated border glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/30 rounded-xl blur-xl animate-pulse opacity-50" style={{ animationDuration: '3s' }} />
            
            <div className="relative z-10">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                  Create Account
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground/80">
                  Start your culinary journey with RecipeVision
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <form onSubmit={handleSignup} className="space-y-5">
                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first-name" className="text-sm font-semibold text-muted-foreground/90">
                        First Name
                      </Label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
                        <div className="relative flex items-center">
                          <User className="absolute left-3 h-4 w-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-300" />
                          <Input
                            id="first-name"
                            placeholder="John"
                            required
                            value={formData.firstName}
                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                            className="pl-10 h-12 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/50 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last-name" className="text-sm font-semibold text-muted-foreground/90">
                        Last Name
                      </Label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
                        <div className="relative flex items-center">
                          <User className="absolute left-3 h-4 w-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-300" />
                          <Input
                            id="last-name"
                            placeholder="Doe"
                            required
                            value={formData.lastName}
                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                            className="pl-10 h-12 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/50 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Email Field */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-muted-foreground/90">
                      Email Address
                    </Label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 h-4 w-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-300" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="john@example.com"
                          required
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-10 h-12 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/50 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-muted-foreground/90">
                      Password
                    </Label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 h-4 w-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-300" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Create a strong password"
                          required
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="pl-10 pr-10 h-12 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/50 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 h-4 w-4 text-muted-foreground/60 hover:text-primary transition-colors duration-300"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Requirements */}
                  <div className="space-y-2 p-4 bg-primary/5 rounded-lg border border-primary/10">
                    <p className="text-sm font-medium text-muted-foreground/80">Password requirements:</p>
                    <div className="grid gap-1 text-xs text-muted-foreground/70">
                      <div className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-primary" />
                        <span>At least 8 characters</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-primary" />
                        <span>One uppercase letter</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-primary" />
                        <span>One number</span>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Signup Button */}
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full h-12 relative overflow-hidden group bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary hover:to-primary shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Sparkles className="h-5 w-5" />
                      )}
                      {isLoading ? 'Creating account...' : 'Create Account'}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
                  </Button>
                </form>

                {error && <div className="text-red-500 text-sm text-center mt-2">{error}</div>}

                {/* Terms and Privacy */}
                <div className="text-center text-xs text-muted-foreground/60">
                  By creating an account, you agree to our{' '}
                  <Link href="#" className="text-primary hover:text-primary/80 underline-offset-4 hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="#" className="text-primary hover:text-primary/80 underline-offset-4 hover:underline">
                    Privacy Policy
                  </Link>
                </div>

                {/* Sign In Link */}
                <div className="text-center pt-2">
                  <p className="text-sm text-muted-foreground/80">
                    Already have an account?{' '}
                    <Link href="/login" className="text-primary hover:text-primary/80 font-semibold transition-colors duration-300 underline-offset-4 hover:underline">
                      Sign in
                    </Link>
                  </p>
                </div>
              </CardContent>
            </div>

            {/* Floating decorative elements */}
            <div className="absolute top-4 right-4 w-6 h-6 bg-primary/10 rounded-full blur-sm animate-float" />
            <div className="absolute bottom-4 left-4 w-4 h-4 bg-primary/8 rounded-full blur-sm animate-float-slow" />
            <div className="absolute top-1/2 left-2 w-3 h-3 bg-primary/6 rounded-full blur-sm animate-sparkle" style={{ animationDelay: '1s' }} />
          </Card>

          {/* Back to Home Link */}
          <Link 
            href="/" 
            className="flex items-center gap-2 mt-8 text-sm text-muted-foreground/70 hover:text-primary transition-colors duration-300 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out [animation-delay:0.4s]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
