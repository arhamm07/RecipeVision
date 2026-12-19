# RecipeVision frontend

Run `python main.py` from the project root first. In a separate shell in `Frontend/`, install the locked packages and build the local preview.

```sh
npm ci
npm run build
npm start
```

Open [RecipeVision](http://127.0.0.1:9002) and choose **Try a sample photo**, then **Find recipes**. The preview uses Python 3 to serve only the static export under `out/` on loopback. Rebuild and restart after editing. For development with hot reload, use `npm run dev` instead. The preview's response headers apply to `npm start`.

## UI structure

- `src/app` contains the landing page, sign-in and signup routes, and the kitchen at `/app/`.
- `src/components` contains account controls, the upload form, search history, results and cooking view.
- `src/hooks/use-kitchen.ts` coordinates requests, cancellation and saving results.
- `src/lib/api.ts` normalizes both API result formats. `src/lib/photo.ts` prepares the selected photos.
- `originals/` retains the previous artwork outside the public export. The backend integration test uses the original pizza screenshot.

Select up to six images at a time. Only the selected image is submitted. Images are resized to a maximum edge of 1024 pixels and re-encoded as JPEG. Guests can search locally. Signed-in users save searches automatically, including the prepared photo. Deleting history removes the saved search and its recipes.

## Local configuration

Keep the frontend and API on the same hostname. The browser calls port 5000 on the current host by default. Session cookies are HttpOnly. The browser sends credentials to the API, and the API restricts browser origins to localhost and 127.0.0.1 on port 9002. Do not put secrets in frontend environment variables.

## Checks

```sh
npm run typecheck
npm test
npm run build
python -m unittest discover -s tests -v
```

The last command verifies the preview handler and response headers against the built files.
