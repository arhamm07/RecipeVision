import re
from functools import lru_cache

from . import config


@lru_cache(maxsize=1)
def client():
    from openai import OpenAI

    return OpenAI(
        base_url=config.OPENROUTER_URL,
        api_key=config.router_key(),
        timeout=45,
        max_retries=1,
    )


class ProviderError(Exception):
    """An upstream error safe to display to the user."""

    def __init__(self, message, status=503):
        super().__init__(message)
        self.status = status


def generate(caption):
    from openai import APIConnectionError, APIStatusError

    prompt = f"""You are an expert recipe writing assistant who creates simple, clear, and correctly formatted recipes.

Here is an example of a perfect recipe:
###
Dish Description: "a fresh garden salad with tomatoes, cucumbers, and a light vinaigrette"

RECIPE:
Title: Simple Garden Salad

Ingredients:
- 1 head of romaine lettuce, chopped
- 1 cup cherry tomatoes, halved
- 1 cucumber, sliced
- 1/4 cup red onion, thinly sliced
- 2 tablespoons olive oil
- 1 tablespoon red wine vinegar
- Salt and pepper to taste

Instructions:
1. In a large bowl, combine the lettuce, tomatoes, cucumber, and red onion.
2. In a small bowl, whisk together the olive oil, red wine vinegar, salt, and pepper.
3. Pour the dressing over the salad and toss to combine.
4. Serve immediately.
###

Now, based on the dish description below, generate a new recipe following the exact same format.

Dish Description: "{caption}"

RECIPE:
"""
    try:
        response = client().chat.completions.create(
            model=config.router_model(),
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
        )
    except APIConnectionError as exc:
        raise ProviderError("Cannot reach OpenRouter. Try again shortly.") from exc
    except APIStatusError as exc:
        if exc.status_code == 429:
            raise ProviderError("OpenRouter is rate-limited. Try again later.", 429) from exc
        if exc.status_code == 404:
            raise ProviderError("The selected OpenRouter model is unavailable. Try Find recipes instead.") from exc
        if exc.status_code in (401, 402, 403):
            raise ProviderError("OpenRouter denied access. Check the API key and account settings.") from exc
        raise ProviderError("OpenRouter could not generate a recipe. Try again later.", 502) from exc
    if not response.choices:
        return None
    return parse_recipe(response.choices[0].message.content or "")


def parse_recipe(text):
    text = text.replace("**", "").strip()
    parts = re.split(r"Ingredients:|Instructions:", text, flags=re.IGNORECASE)
    if len(parts) != 3:
        return None
    heading, ingredients, instructions = parts
    title = re.split("Title:", heading, flags=re.IGNORECASE)[-1].strip().splitlines()
    items = [line.strip().lstrip("-*• ") for line in ingredients.splitlines()]
    steps = [re.sub(r"^\d+[.)]\s*", "", line.strip()) for line in instructions.splitlines()]
    items, steps = list(filter(None, items)), list(filter(None, steps))
    if not title or not items or not steps:
        return None
    return {"title": title[0], "ingredients": items, "instructions": steps}
