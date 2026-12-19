import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <img src="/tomato.svg" width="36" height="36" alt="" />
      RecipeVision
    </Link>
  );
}

export function DishPhoto() {
  return (
    <img
      className="dish"
      alt="Spaghetti tossed with roasted tomatoes, fresh basil and parmesan"
      src="/pasta.webp"
      srcSet="/pasta-small.webp 768w, /pasta.webp 1200w"
      sizes="(max-width: 740px) 95vw, 48vw"
      width="1200"
      height="1200"
      fetchPriority="high"
    />
  );
}
