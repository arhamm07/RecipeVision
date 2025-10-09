"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Recipe } from '@/lib/types';

const RECIPES_STORAGE_KEY = 'recipe-vision-recipes';

export function useRecipes(): {
  recipes: Recipe[];
  addRecipe: (recipe: Recipe) => void;
  deleteRecipe: (id: string) => void;
  isLoaded: boolean;
} {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedRecipes = localStorage.getItem(RECIPES_STORAGE_KEY);
      if (storedRecipes) {
        setRecipes(JSON.parse(storedRecipes));
      }
    } catch (error) {
      console.error("Failed to load recipes from local storage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateLocalStorage = (updatedRecipes: Recipe[]) => {
    try {
      localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(updatedRecipes));
    } catch (error) {
      console.error("Failed to save recipes to local storage", error);
    }
  };

  const addRecipe = useCallback((recipe: Recipe) => {
    setRecipes(prevRecipes => {
      const newRecipes = [recipe, ...prevRecipes];
      updateLocalStorage(newRecipes);
      return newRecipes;
    });
  }, []);

  const deleteRecipe = useCallback((id: string) => {
    setRecipes(prevRecipes => {
      const newRecipes = prevRecipes.filter(recipe => recipe.id !== id);
      updateLocalStorage(newRecipes);
      return newRecipes;
    });
  }, []);

  return { recipes, addRecipe, deleteRecipe, isLoaded };
}
