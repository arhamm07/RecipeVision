export interface Recipe {
  id: string;
  imageUrl: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  totalTime?: number;
  yields?: string;
  url?: string;
}

export interface Chat {
  id: string;
  imageUrl: string;
  title: string;
  recipes: Recipe[];
  createdAt: string;
  k?: number;
  alpha?: number;
}
