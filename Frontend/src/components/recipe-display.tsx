'use client';

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ThumbsUp, ThumbsDown, Star, ClipboardCopy, Clock, Users } from 'lucide-react';
import type { Recipe } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

type RecipeDisplayProps = {
  recipe: Recipe;
};

export function RecipeDisplay({ recipe }: RecipeDisplayProps) {
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<'liked' | 'disliked' | null>(null);

  const handleShare = () => {
    const recipeText = `
**${recipe.title}**

**Ingredients:**
${recipe.ingredients.map(ing => `• ${ing}`).join('\n')}

**Instructions:**
${recipe.instructions.map((step, i) => `• ${step}`).join('\n')}
    `;

    navigator.clipboard.writeText(recipeText.trim());
    toast({
      title: "Recipe Copied!",
      description: "You can now paste the recipe to share it.",
    });
  };

  return (
    <div className="p-4 md:p-8">
      <Card className="overflow-hidden">
        <div className="h-64 w-full relative">
          <Image 
            src={recipe.imageUrl} 
            alt={recipe.title} 
            layout="fill" 
            objectFit="cover" 
            data-ai-hint="recipe food"
            onError={(e) => {
              // Fallback to a placeholder if image fails to load
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY0NzQ4YiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkZvb2QgSW1hZ2U8L3RleHQ+PC9zdmc+';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <CardHeader className="absolute bottom-0 text-white">
            <CardTitle className="text-3xl font-bold">{recipe.title}</CardTitle>
            <CardDescription className="text-primary-foreground/80">Here is your AI-generated recipe.</CardDescription>
          </CardHeader>
        </div>
        
        <CardContent className="p-6 grid gap-8 md:grid-cols-3">
          <div className="md:col-span-1 space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-3">Ingredients</h3>
              <ul className="space-y-2">
                {recipe.ingredients.map((ingredient, index) => (
                  <li key={index} className="flex items-start">
                    <span className="mr-3 mt-1.5 block h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                    <span className="text-sm leading-relaxed">{ingredient}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {(recipe.totalTime || recipe.yields) && (
              <>
                <Separator />
                <div className="space-y-3">
                  {recipe.totalTime && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{recipe.totalTime} minutes</span>
                    </div>
                  )}
                  {recipe.yields && (
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{recipe.yields}</span>
                    </div>
                  )}
                </div>
              </>
            )}
            
            <Separator />
            <div>
               <h3 className="text-xl font-semibold mb-3">Feedback</h3>
               <p className="text-sm text-muted-foreground mb-4">Did you like this recipe?</p>
               <div className="flex items-center gap-2">
                  <Button variant={feedback === 'liked' ? 'default' : 'outline'} size="icon" onClick={() => setFeedback('liked')}>
                    <ThumbsUp className="h-4 w-4" />
                  </Button>
                  <Button variant={feedback === 'disliked' ? 'destructive' : 'outline'} size="icon" onClick={() => setFeedback('disliked')}>
                    <ThumbsDown className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center gap-1 ml-auto">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5 text-yellow-400" />)}
                  </div>
               </div>
            </div>
            <Button onClick={handleShare} className="w-full">
              <ClipboardCopy className="mr-2 h-4 w-4" />
              Copy Recipe
            </Button>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold mb-3">Instructions</h3>
            <div className="space-y-3">
              {recipe.instructions.map((instruction, index) => (
                <div key={index} className="flex items-start">
                  <span className="mr-3 mt-1.5 block h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-sm leading-relaxed">{instruction}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
