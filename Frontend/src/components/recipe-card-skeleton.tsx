import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, ChefHat, Clock, Users } from 'lucide-react';

export function RecipeCardSkeleton() {
  return (
    <div className="p-4 md:p-8">
      <Card className="overflow-hidden shadow-lg">
        {/* Hero Image Skeleton with Gradient Overlay */}
        <div className="relative h-64 w-full bg-gradient-to-br from-muted to-muted/50">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="space-y-3">
              <Skeleton className="h-8 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
            </div>
          </div>
          {/* Animated cooking indicator */}
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span className="text-xs text-white font-medium">Cooking up your recipe...</span>
            </div>
          </div>
        </div>
        
        <CardContent className="p-6 grid gap-8 md:grid-cols-3">
          {/* Left Column - Ingredients & Actions */}
          <div className="md:col-span-1 space-y-6">
            {/* Ingredients Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ChefHat className="h-5 w-5 text-primary" />
                <Skeleton className="h-6 w-24 rounded-md" />
              </div>
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="h-2 w-2 rounded-full mt-2 flex-shrink-0" />
                    <Skeleton className={`h-4 rounded-md flex-1 ${i % 2 === 0 ? 'w-full' : 'w-5/6'}`} />
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Recipe Stats */}
            <div className="space-y-3">
              <Skeleton className="h-5 w-20 rounded-md" />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Skeleton className="h-4 w-16 rounded-md" />
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <Skeleton className="h-4 w-12 rounded-md" />
                </div>
              </div>
            </div>

            <Separator />

            {/* Feedback Section */}
            <div className="space-y-3">
              <Skeleton className="h-5 w-16 rounded-md" />
              <Skeleton className="h-4 w-48 rounded-md" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-9 rounded-md" />
                <Skeleton className="h-9 w-9 rounded-md" />
                <div className="flex items-center gap-1 ml-auto">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-5 w-5 rounded-sm" />
                  ))}
                </div>
              </div>
            </div>

            {/* Copy Recipe Button */}
            <Skeleton className="h-10 w-full rounded-md" />
          </div>

          {/* Right Column - Instructions */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <div className="h-6 w-1 bg-primary rounded-full" />
              <Skeleton className="h-6 w-32 rounded-md" />
            </div>
            
            <div className="space-y-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="flex gap-4 group">
                  {/* Step Number Badge */}
                  <div className="flex-shrink-0">
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                  
                  {/* Instruction Text */}
                  <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className={`h-4 rounded-md ${index % 3 === 0 ? 'w-full' : index % 3 === 1 ? 'w-5/6' : 'w-4/5'}`} />
                    {index % 2 === 0 && (
                      <Skeleton className="h-4 w-3/4 rounded-md" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Additional Tips Section */}
            <div className="mt-8 p-4 rounded-lg bg-muted/30 border border-dashed border-muted-foreground/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-4 w-4 rounded-full bg-primary/20" />
                <Skeleton className="h-5 w-24 rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-5/6 rounded-md" />
                <Skeleton className="h-4 w-4/5 rounded-md" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Floating Loading Indicator */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="bg-background border shadow-lg rounded-full px-4 py-2 flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm font-medium">Generating your recipe...</span>
        </div>
      </div>
    </div>
  );
}
