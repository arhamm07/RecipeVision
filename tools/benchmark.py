"""Local timing checks. No OpenRouter calls or persistent database writes."""
import argparse
import base64
import sys
from pathlib import Path
from statistics import median
from time import perf_counter


def data_benchmark():
    from recipevision import config, retrieval

    start = perf_counter()
    rows = retrieval.load_rows(config.RECIPES)
    loaded = perf_counter()
    for row in rows:
        retrieval.format_recipe(row, "example")
    print(f"CSV load ({len(rows)} rows): {loaded - start:.3f} s")
    print(f"Format all rows: {perf_counter() - loaded:.3f} s")


def api_benchmark(image):
    start = perf_counter()
    from recipevision import create_app

    app = create_app({"SQLALCHEMY_DATABASE_URI": "sqlite://", "TESTING": True})
    client = app.test_client()
    if client.get("/test").status_code != 200:
        raise RuntimeError("Health check failed")
    print(f"App import through health check: {perf_counter() - start:.3f} s")
    if image is None:
        return
    payload = {"image": base64.b64encode(image.read_bytes()).decode("ascii")}
    timings = []
    for _ in range(4):
        start = perf_counter()
        result = client.post("/api/generate-recipe", json=payload)
        timings.append(perf_counter() - start)
        if not result.is_json or not result.json.get("recipes"):
            raise RuntimeError(f"Retrieval failed ({result.status_code}): {result.get_json(silent=True)}")
    print(f"First retrieval: {timings[0]:.3f} s")
    print(f"Median of three warm retrievals: {median(timings[1:]):.3f} s")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--data", action="store_true", help="Measure CSV processing only")
    mode.add_argument("--image", type=Path, help="Also measure local retrieval on a food photo")
    args = parser.parse_args()
    if args.data:
        data_benchmark()
    else:
        api_benchmark(args.image)
    if sys.platform == "linux":
        import resource

        print(f"Process peak RSS: {resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024:.1f} MiB")
