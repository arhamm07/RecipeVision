'use client';

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, Users, ExternalLink, Eye, Share2 } from 'lucide-react';
import type { Recipe } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

type RecipesDisplayProps = {
  recipes: Recipe[];
};

export function RecipesDisplay({ recipes }: RecipesDisplayProps) {
  const { toast } = useToast();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const handleViewRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
  };

  const handleBackToList = () => {
    setSelectedRecipe(null);
  };

  const handleShare = (recipe: Recipe) => {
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

  const handleOpenUrl = (url: string) => {
    window.open(url, '_blank');
  };

  if (selectedRecipe) {
    console.log('Rendering recipe:', selectedRecipe.title);
    console.log('Ingredients:', selectedRecipe.ingredients);
    console.log('Instructions:', selectedRecipe.instructions);
    
    return (
      <div className="p-4 md:p-8">
        <Card className="overflow-hidden">
          <div className="h-64 w-full relative">
            <Image 
              src={selectedRecipe.imageUrl} 
              alt={selectedRecipe.title} 
              layout="fill" 
              objectFit="cover"
              onError={(e) => {
                // Fallback to a placeholder if image fails to load
                const target = e.target as HTMLImageElement;
                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY0NzQ4YiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkZvb2QgSW1hZ2U8L3RleHQ+PC9zdmc+';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <CardHeader className="absolute bottom-0 text-white">
              <CardTitle className="text-3xl font-bold">{selectedRecipe.title}</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                AI-generated recipe based on your image
              </CardDescription>
            </CardHeader>
          </div>
          
          <CardContent className="p-6 grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1 space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-3">Ingredients</h3>
                <ul className="space-y-2">
                  {selectedRecipe.ingredients.map((ingredient, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-3 mt-1.5 block h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{ingredient}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {(selectedRecipe.totalTime || selectedRecipe.yields) && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    {selectedRecipe.totalTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{selectedRecipe.totalTime} minutes</span>
                      </div>
                    )}
                    {selectedRecipe.yields && (
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{selectedRecipe.yields}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold mb-3">Instructions</h3>
              <div className="space-y-3">
                {selectedRecipe.instructions.map((instruction, index) => (
                  <div key={index} className="flex items-start">
                    <span className="mr-3 mt-1.5 block h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                    <span className="text-sm leading-relaxed">{instruction}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-6 flex gap-3">
          <Button onClick={handleBackToList} variant="outline">
            ← Back to All Recipes
          </Button>
          <Button onClick={() => handleShare(selectedRecipe)}>
            Copy Recipe
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Generated Recipes</h2>
        <p className="text-muted-foreground">
          Found {recipes.length} recipe suggestions based on your image
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((recipe, index) => (
          <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 w-full relative">
              <Image 
                src={recipe.imageUrl} 
                alt={recipe.title} 
                layout="fill" 
                objectFit="cover"
                onError={(e) => {
                  // Fallback to a placeholder if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY0NzQ4YiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkZvb2QgSW1hZ2U8L3RleHQ+PC9zdmc+';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="bg-background/80">
                  #{index + 1}
                </Badge>
              </div>
            </div>
            
            <CardContent className="p-4">
              <CardTitle className="text-lg mb-2 line-clamp-2">{recipe.title}</CardTitle>
              
              {(recipe.totalTime || recipe.yields) && (
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  {recipe.totalTime && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{recipe.totalTime} min</span>
                    </div>
                  )}
                  {recipe.yields && (
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{recipe.yields}</span>
                    </div>
                  )}
                </div>
              )}
              
              <Button 
                onClick={() => handleViewRecipe(recipe)} 
                className="w-full"
                size="sm"
              >
                <Eye className="mr-2 h-4 w-4" />
                View Recipe
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
} 