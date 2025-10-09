import type { Chat } from '@/lib/types';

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

export async function generateRecipeAPI(input: GenerateRecipeInput): Promise<BackendResponse> {
  try {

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

    // Optionally inspect response status/headers during debugging

    if (!response.ok) {
      // Try to extract a helpful error message from JSON or fall back to text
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
        // swallow parsing error; fall back to generic message
      }
      throw new Error(message || `HTTP error! status: ${response.status}`);
    }

    const data: BackendResponse = await response.json();
    
    return data;
  } catch (error) {
    throw error;
  }
} 

export async function generateRecipeLLMAPI(input: { photoDataUri: string }): Promise<BackendResponse & { recipe?: any }> {
  try {
    const response = await fetch('http://127.0.0.1:5000/api/generate-recipe-llm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: input.photoDataUri,
      }),
    });
    if (!response.ok) {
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
        // swallow parsing error; fall back to generic message
      }
      throw new Error(message || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    // Map to recipes array for consistency
    if (data.success && data.recipe) {
      return {
        ...data,
        recipes: [data.recipe],
      };
    }
    return data;
  } catch (error) {
    throw error;
  }
}

// --- Auth API ---
const API_BASE = 'http://127.0.0.1:5000/api';
const TOKEN_KEY = 'recipe-vision-token';

export async function loginAPI(email: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Login failed');
  }
  const data = await res.json();
  localStorage.setItem(TOKEN_KEY, data.token);
}

export async function registerAPI(email: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Registration failed');
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
} 

export async function fetchChatsAPI(): Promise<Chat[]> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`${API_BASE}/chats`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to fetch chats');
  }
  return await res.json();
}

export async function saveChatAPI(chat: Omit<Chat, 'id'>): Promise<Chat> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`${API_BASE}/chats`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(chat)
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to save chat');
  }
  return await res.json();
} 

export async function deleteChatAPI(chatId: number | string): Promise<void> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`${API_BASE}/chats/${chatId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Failed to delete chat');
  }
} 