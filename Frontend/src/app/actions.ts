'use server';

interface GenerateRecipeInput {
  photoDataUri: string;
  k?: number;
  alpha?: number;
}

interface Recipe {
  title: string;
  ingredients: string[];
  instructions: string[];
  total_time: number;
  yields: string;
  url: string;
  image_url: string;
  generated_caption: string;
}

interface BackendResponse {
  success: boolean;
  recipes: Recipe[];
  count: number;
}

export async function generateRecipeAction(input: GenerateRecipeInput) {
  try {
    console.log('Attempting to connect to backend API...');
    console.log('Request payload:', {
      image: input.photoDataUri.substring(0, 50) + '...',
      k: input.k || 5,
      alpha: input.alpha || 0.5,
    });

    const response = await fetch('http://127.0.0.1:5000/api/generate-recipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: input.photoDataUri,
        k: input.k || 5,
        alpha: input.alpha || 0.5,
      }),
    });

    // Basic diagnostics (can be silenced later if too noisy)
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      // Robust error parsing (JSON or text)
      let message = '';
      try {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const errorData = await response.json();
          message = (errorData && (errorData.error || errorData.message)) || '';
        } else {
          const text = await response.text();
          try {
            const parsed = JSON.parse(text);
            message = (parsed && (parsed.error || parsed.message)) || '';
          } catch {
            message = text;
          }
        }
      } catch (e) {
        console.warn('Failed to parse backend error (server action):', e);
      }
      throw new Error(message || `HTTP error! status: ${response.status}`);
    }

    const data: BackendResponse = await response.json();
    console.log('Backend response data:', data);
    
    if (!data.success) {
      throw new Error('Backend returned an error');
    }

    // Return all recipes from the backend response
    if (data.recipes && data.recipes.length > 0) {
      return {
        success: true,
        data: {
          recipes: data.recipes.map(recipe => ({
            title: recipe.title,
            ingredients: recipe.ingredients,
            instructions: recipe.instructions,
            total_time: recipe.total_time,
            yields: recipe.yields,
            url: recipe.url,
            image_url: recipe.image_url,
            generated_caption: recipe.generated_caption,
          }))
        }
      };
    } else {
      throw new Error('No recipes found');
    }
  } catch (error) {
    console.warn('Error calling backend API:', error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { success: false, error: errorMessage };
  }
}
