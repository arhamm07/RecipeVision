import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  ImagePlus,
  LoaderCircle,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { message, Options } from "@/lib/api";
import { preparePhoto } from "@/lib/photo";

type Props = {
  signedIn: boolean;
  busy: boolean;
  cancel: () => void;
  run: (photo: string, options: Options) => void;
};

export function Composer({ signedIn, busy, cancel, run }: Props) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const photo = photos[selected] || "";
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [reading, setReading] = useState(false);
  const [options, setOptions] = useState<Options>({ k: 5, alpha: 0.5, generate: false });
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);

  async function load(files?: File[]) {
    const current = ++version.current;
    setError("");
    setReading(true);
    try {
      const sources = files ?? [await (await fetch("/pasta-small.webp")).blob()];
      if (sources.length + photos.length > 6) throw new Error("Choose up to six photos at a time.");
      const prepared = [];
      // Decode one image at a time to cap peak memory on mobile.
      for (const file of sources) prepared.push(await preparePhoto(file));
      if (current === version.current) {
        setSelected(photos.length);
        setPhotos([...photos, ...prepared]);
      }
    } catch (e) {
      if (current === version.current) setError(message(e));
    } finally {
      if (current === version.current) setReading(false);
    }
  }

  useEffect(() => {
    if (new URLSearchParams(location.search).has("sample")) {
      history.replaceState(history.state, "", "/app/");
      void load();
    }
  }, []);

  return (
    <section className="composer">
      <div className="intro">
        <h1>What’s cooking?</h1>
        <p>Start with a clear photo of a finished dish.</p>
      </div>
      <div className="panel">
        <div className="upload">
          <input
            hidden
            ref={input}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files;
              if (file?.length) void load(Array.from(file));
              event.target.value = "";
            }}
          />
          <button
            className={`drop ${drag ? "drag" : ""}`}
            disabled={busy || reading}
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (!busy && !reading && e.dataTransfer.files.length)
                void load(Array.from(e.dataTransfer.files));
            }}
          >
            {photo ? (
              <>
                <img src={photo} alt="Selected dish" />
                <span className="change">
                  {photos.length < 6 ? "Add photos" : "Six photos selected"}
                </span>
              </>
            ) : (
              <>
                <span className="circle">
                  <ImagePlus />
                </span>
                <strong>{reading ? "Preparing…" : "Choose photos"}</strong>
                <span>or drop it here</span>
                <small>JPEG, PNG or WebP · 4 MB each</small>
              </>
            )}
          </button>
          {photo && !busy && (
            <button
              aria-label="Remove photo"
              className="remove"
              disabled={reading}
              onClick={() => {
                setPhotos(photos.filter((_, i) => i !== selected));
                setSelected(Math.max(0, selected - 1));
              }}
            >
              <X />
            </button>
          )}
          {photos.length > 1 && (
            <div className="previews" aria-label="Choose the photo to search">
              {photos.map((src, i) => (
                <button
                  key={i}
                  aria-label={"Select photo " + (i + 1)}
                  aria-pressed={i === selected}
                  disabled={busy || reading}
                  onClick={() => setSelected(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
          {!photo && (
            <button className="sample" disabled={reading} onClick={() => load()}>
              <img alt="" src="/pasta-small.webp" />
              Try a sample photo <ArrowRight />
            </button>
          )}
        </div>
        <div className="settings">
          <fieldset disabled={busy}>
            <legend>Choose a method</legend>
            <div className="modes">
              {[false, true].map((generate) => (
                <button
                  key={String(generate)}
                  aria-pressed={options.generate === generate}
                  onClick={() => setOptions({ ...options, generate })}
                >
                  {generate ? <Sparkles /> : <Camera />}
                  {generate ? "Create with AI" : "Find recipes"}
                </button>
              ))}
            </div>
            {options.generate ? (
              <p>
                Generate one recipe with AI. Only the image caption is sent to OpenRouter. Check
                ingredients and cooking times before use.
              </p>
            ) : (
              <>
                <p>Match your dish against over 35,000 recipes in the collection.</p>
                <details>
                  <summary>
                    <SlidersHorizontal />
                    Search settings
                  </summary>
                  <label>
                    Results <output>{options.k}</output>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={options.k}
                      onChange={(e) => setOptions({ ...options, k: +e.target.value })}
                    />
                  </label>
                  <label>
                    Photo weight <output>{Math.round(options.alpha * 100)}%</output>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step=".05"
                      value={options.alpha}
                      onChange={(e) => setOptions({ ...options, alpha: +e.target.value })}
                    />
                  </label>
                  <small>Lower values favor the caption over the photo.</small>
                </details>
              </>
            )}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {busy ? (
            <div role="status">
              <LoaderCircle className="spin" /> Looking at your dish…{" "}
              <button className="underline" onClick={cancel}>
                Cancel
              </button>
            </div>
          ) : options.generate && !signedIn ? (
            <Link href="/login/" className="button">
              Sign in to generate <ArrowRight />
            </Link>
          ) : (
            <button
              disabled={!photo || reading}
              className="button"
              onClick={() => run(photo, options)}
            >
              {options.generate ? "Create recipe" : "Find recipes"} <ArrowRight />
            </button>
          )}
          <small>
            {busy
              ? "The first search can take a little longer."
              : signedIn
                ? "Photos and recipes are saved in your history."
                : "Sign in to save your recipes and photos."}
          </small>
        </div>
      </div>
    </section>
  );
}
