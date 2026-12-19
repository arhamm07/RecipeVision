import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  Printer,
  ThumbsDown,
  ThumbsUp,
  Users,
} from "lucide-react";
import { Collection, Recipe } from "@/lib/api";

function Photo({ recipe, fallback }: { recipe: Recipe; fallback: string }) {
  const [failed, setFailed] = useState(false);
  const remote = recipe.imageUrl;
  const src =
    !failed && remote && /^https:\/\/(www\.allrecipes\.com|cdn\.jwplayer\.com)\//i.test(remote)
      ? remote
      : fallback;
  if (!src || (src === fallback && !/^(data:image\/(jpeg|png|webp);base64,)/i.test(src)))
    return null;
  return (
    <img
      loading="lazy"
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function Facts({ recipe }: { recipe: Recipe }) {
  return (
    <div className="facts">
      {!!recipe.totalTime && (
        <span>
          <Clock3 />
          {recipe.totalTime} min
        </span>
      )}
      {recipe.yields && (
        <span>
          <Users />
          {recipe.yields}
        </span>
      )}
    </div>
  );
}

function Detail({ recipe, photo }: { recipe: Recipe; photo: string }) {
  const [copy, setCopy] = useState("Copy");
  const [rating, setRating] = useState("");
  async function copyText() {
    try {
      await navigator.clipboard.writeText(
        [
          recipe.title,
          "",
          "Ingredients",
          ...recipe.ingredients,
          "",
          "Method",
          ...recipe.instructions.map((line, i) => i + 1 + ". " + line),
        ].join("\n"),
      );
      setCopy("Copied");
    } catch {
      setCopy("Copy unavailable");
    }
  }
  return (
    <article className="detail">
      <div className="recipe-head">
        <Photo recipe={recipe} fallback={photo} />
        <div>
          <h1>{recipe.title}</h1>
          <Facts recipe={recipe} />
          <div className="tools">
            <button onClick={copyText}>
              {copy === "Copied" ? <Check /> : <Copy />}
              {copy}
            </button>
            <button onClick={() => window.print()}>
              <Printer />
              Print
            </button>
            {recipe.url?.startsWith("https://") && (
              <a href={recipe.url} target="_blank" rel="noopener noreferrer">
                Source <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="method">
        <section>
          <h2>Ingredients</h2>
          {recipe.ingredients.map((line, i) => (
            <label key={i}>
              <input type="checkbox" />
              <span>{line}</span>
            </label>
          ))}
        </section>
        <section>
          <h2>Method</h2>
          <ol>
            {recipe.instructions.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
          <div className="tools">
            Helpful?
            {["Yes", "No"].map((value, i) => (
              <button
                aria-pressed={rating === value}
                key={value}
                onClick={() => setRating(rating === value ? "" : value)}
              >
                {i ? <ThumbsDown /> : <ThumbsUp />}
                {value}
              </button>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

export default function Results({ data, reset }: { data: Collection; reset: () => void }) {
  const [index, setIndex] = useState<number | null>(data.recipes.length === 1 ? 0 : null);
  const back = index !== null && data.recipes.length > 1;
  return (
    <section className="results">
      <button
        className="back"
        onClick={() => {
          if (back) setIndex(null);
          else reset();
          window.scrollTo(0, 0);
        }}
      >
        <ArrowLeft />
        {back ? "All matches" : "New search"}
      </button>
      {index !== null ? (
        <Detail recipe={data.recipes[index]} photo={data.imageUrl} />
      ) : (
        <>
          <h1>Recipe matches</h1>
          <p>Choose a recipe to see the ingredients and method.</p>
          <div className="cards">
            {data.recipes.map((recipe, i) => (
              <button
                key={i}
                onClick={() => {
                  setIndex(i);
                  window.scrollTo(0, 0);
                }}
              >
                <Photo recipe={recipe} fallback={data.imageUrl} />
                <div>
                  <h3>{recipe.title}</h3>
                  <Facts recipe={recipe} />
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
