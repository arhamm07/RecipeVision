"use client";

import { useState, useEffect } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Header } from '@/components/layout/header';
import { ImageUpload } from '@/components/image-upload';
import { RecipeDisplay } from '@/components/recipe-display';
import { RecipesDisplay } from '@/components/recipes-display';
import { RecipeCardSkeleton } from '@/components/recipe-card-skeleton';
import { RecipeHistory } from '@/components/recipe-history';
import { useRecipes } from '@/hooks/use-recipes';
import { useToast } from '@/hooks/use-toast';
import type { Recipe, Chat } from '@/lib/types';
import { generateRecipeAPI, generateRecipeLLMAPI, fetchChatsAPI, saveChatAPI, deleteChatAPI } from '@/lib/api';

type ModelType = 'retrieval' | 'generation';

export default function AppPage() {
  // Remove useRecipes (localStorage)
  // const { recipes, addRecipe, deleteRecipe, isLoaded } = useRecipes();
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Load chats from backend on mount
  useEffect(() => {
    setIsLoaded(false);
    setError(null);
    fetchChatsAPI()
      .then(data => setChats(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())))
      .catch(err => setError(err.message || 'Failed to load history'))
      .finally(() => setIsLoaded(true));
  }, []);

  const handleGenerateRecipe = async (imageDataUri: string, k: number, alpha: number, modelType: ModelType) => {
    setIsLoading(true);
    setSelectedChat(null);
    try {
      let result;
      if (modelType === 'generation') {
        result = await generateRecipeLLMAPI({ photoDataUri: imageDataUri });
      } else {
        result = await generateRecipeAPI({ photoDataUri: imageDataUri, k, alpha });
      }
      if (result.success && result.recipes?.length > 0) {
        // Create a new chat session (omit id, backend will assign)
        const recipesArr = result.recipes;
        const newChat = {
          imageUrl: imageDataUri,
          title: `Recipe Generation - ${new Date().toLocaleDateString()}`,
          recipes: recipesArr.map((recipe, index) => ({
            id: `${Date.now()}-${index}`,
            imageUrl: recipe.image_url || imageDataUri,
            title: recipe.title,
            ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : String(recipe.ingredients).split('\n'),
            instructions: Array.isArray(recipe.instructions) ? recipe.instructions : String(recipe.instructions).split('\n'),
            totalTime: recipe.total_time,
            yields: recipe.yields,
            url: recipe.url,
          })),
          createdAt: new Date().toISOString(),
          k,
          alpha,
        };
        // Save to backend
        await saveChatAPI(newChat);
        // Reload chats
        const updatedChats = (await fetchChatsAPI()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setChats(updatedChats);
        setSelectedChat(updatedChats[0]);
      } else {
        toast({
          title: "Error Generating Recipe",
          description: "No recipes found or backend returned an error.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.warn('Recipe generation error:', error);
      const message = error instanceof Error ? error.message : 'An unexpected error occurred while generating the recipe.';
      // Handle explicit non-food validation error from backend
      if (typeof message === 'string' && message.toLowerCase().includes('image is not food')) {
        toast({
          title: 'Not a food image',
          description: 'The uploaded image does not appear to be food. Please upload a clear photo of a dish or ingredients.',
          variant: 'destructive',
        });
        // Do not save history; simply return
        return;
      }
      toast({
        title: "Error Generating Recipe",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
  };

  const handleDeleteChat = async (id: string | number) => {
    try {
      await deleteChatAPI(id);
      const updatedChats = await fetchChatsAPI();
      setChats(updatedChats);
      if (selectedChat?.id === id) {
        setSelectedChat(null);
      }
    } catch (err: any) {
      toast({
        title: 'Error Deleting Chat',
        description: err.message || 'Failed to delete chat',
        variant: 'destructive',
      });
    }
  };

  const handleNewRecipe = () => {
    setSelectedChat(null);
  };

  const renderContent = () => {
    if (isLoading) {
      return <RecipeCardSkeleton />;
    }
    if (selectedChat) {
      return <RecipesDisplay recipes={selectedChat.recipes} />;
    }
    return <ImageUpload onGenerate={handleGenerateRecipe} isLoading={isLoading} />;
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <RecipeHistory 
          chats={chats}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          activeChatId={selectedChat?.id}
          isLoaded={isLoaded}
        />
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <Header onNewRecipe={handleNewRecipe} />
        <main className="flex-1 flex flex-col">
          {error && <div className="text-red-500 text-center p-2">{error}</div>}
          {renderContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
