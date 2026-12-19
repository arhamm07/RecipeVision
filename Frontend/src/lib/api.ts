export class RequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  method = "GET",
  body?: object,
  signal?: AbortSignal,
): Promise<T> {
  const base =
    process.env.NEXT_PUBLIC_API_URL || `${location.protocol}//${location.hostname}:5000/api`;
  let response: Response;
  try {
    response = await fetch(base + path, {
      credentials: "include",
      method,
      signal,
      cache: "no-store",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new RequestError("Can't reach the kitchen. Check your connection and try again.", 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new RequestError(
      data?.error || data?.message || "Something went wrong. Please try again.",
      response.status,
    );
  }
  return data;
}

export function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export interface Recipe {
  title: string;
  ingredients: string[];
  instructions: string[];
  imageUrl?: string;
  totalTime?: number;
  yields?: string;
  url?: string;
}
export interface Summary {
  id: number;
  title: string;
  createdAt: string;
}
export interface Collection {
  id?: number;
  title: string;
  imageUrl: string;
  recipes: Recipe[];
}
export interface Options {
  k: number;
  alpha: number;
  generate: boolean;
}
interface Result extends Recipe {
  image_url?: string;
  total_time?: number;
}

export async function discover(
  image: string,
  options: Options,
  signal: AbortSignal,
): Promise<Collection> {
  const { generate, k, alpha } = options;
  const data = await request<{ recipe?: Result; recipes?: Result[] }>(
    generate ? "/generate-recipe-llm" : "/generate-recipe",
    "POST",
    generate ? { image } : { image, k, alpha },
    signal,
  );
  const recipes = (data.recipe ? [data.recipe] : data.recipes || []).map((r) => ({
    title: r.title,
    ingredients: r.ingredients,
    instructions: r.instructions,
    imageUrl: r.image_url,
    totalTime: r.total_time,
    yields: r.yields,
    url: r.url,
  }));
  if (!recipes.length) throw new Error("No matches found. Try a clearer photo of the dish.");
  return { title: recipes[0].title, imageUrl: image, recipes };
}
