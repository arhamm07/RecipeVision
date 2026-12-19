# RecipeVision interface

[Desktop preview](home.webp) · [Mobile preview](mobile.webp)

## Cooking flow

1. Enter the kitchen from the landing page or use the sample spaghetti photo.
2. Choose photos or drop them into the upload area. If there is more than one photo, select the thumbnail to use.
3. Search the local collection or sign in for an AI recipe. Search settings adjust result count and photo weight.
4. Open a match, check off ingredients and follow the numbered method. Copy or print the recipe. Checkmarks and the helpfulness control last for the current view.
5. Open History to revisit or delete a saved search. The detail request runs only when an entry is selected.

## Visual conventions

The tomato mark and terracotta buttons identify the main action. The background is warm ivory, with dark text, serif headings and system sans-serif labels. Colors are defined in `src/app/globals.css`. Kitchen-specific layout and print rules live in `src/app/app/kitchen.css`.

The upload and recipe views stack on narrow screens. Navigation icons retain accessible labels when their text is hidden. The history drawer uses a native modal dialog. Loading states respect reduced-motion preferences.
