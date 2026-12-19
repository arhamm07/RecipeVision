import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera, ChefHat, ScanLine } from "lucide-react";
import { Brand, DishPhoto } from "@/components/brand";
import { AccountLinks } from "@/components/account";

const steps = [
  [Camera, "Pick a photo", "Upload a clear shot of the dish you want to make."],
  [ScanLine, "Find a match", "Explore recipes from our collection or generate one with AI."],
  [ChefHat, "Start cooking", "Check off ingredients and follow the steps at your own pace."],
] as const;

export default function Home() {
  return (
    <div className="shell">
      <header className="top">
        <Brand />
        <nav>
          <a className="how-link" href="#how">
            How it works
          </a>
          <AccountLinks />
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="lead">
            <div className="eyebrow">
              <i />
              Photo to recipe
            </div>
            <h1>
              See it.
              <br />
              <em>Cook it.</em>
            </h1>
            <p>Turn a photo of a dish you love into a recipe you can make, one step at a time.</p>
            <Link className="button" href="/app/">
              Find a recipe <ArrowRight />
            </Link>
            <Link className="text-link" href="/app/?sample=1">
              Try a sample photo <ArrowUpRight />
            </Link>
          </div>
          <div className="hero-photo">
            <DishPhoto />
            <Link href="/app/?sample=1" className="caption">
              <div>
                <small>Sample dish</small>
                <strong>Tomato basil spaghetti</strong>
              </div>
              <span className="circle">
                <ArrowUpRight />
              </span>
            </Link>
          </div>
        </section>
        <section className="steps" id="how">
          <h2>How it works</h2>
          <div className="three">
            {steps.map(([Icon, title, copy]) => (
              <article key={title}>
                <Icon />
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <Link href="/app/">
          Open kitchen <ArrowRight />
        </Link>
      </footer>
    </div>
  );
}
