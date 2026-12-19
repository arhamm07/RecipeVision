import csv
import logging
from functools import lru_cache
from threading import Lock

from . import config

logger = logging.getLogger(__name__)

_lock = Lock()
_FIELDS = ("title", "ingredients", "instructions", "total_time", "yields", "url", "image_url")


def load_rows(path):
    # FAISS IDs are positional. Keep the order used to build text_embeddings.npy.
    with path.open(encoding="utf-8", newline="") as source:
        return [{key: row[key] for key in _FIELDS} for row in csv.DictReader(source)]


@lru_cache(maxsize=1)
def resources():
    import faiss
    import torch
    from sentence_transformers import SentenceTransformer

    index = faiss.read_index(str(config.INDEX))
    rows = load_rows(config.RECIPES)
    if not index.is_trained or index.ntotal != len(rows) or index.d != config.CLIP_DIMENSIONS:
        raise ValueError("FAISS index does not match the recipe count or CLIP dimensions")
    vectors = load_vectors(len(rows))
    if vectors is not None and hasattr(index, "nprobe"):
        index.nprobe = min(8, index.nlist)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info("Loaded %d recipes, loading %s on %s", len(rows), config.CLIP_MODEL, device)
    model = SentenceTransformer(config.CLIP_MODEL, device=device)
    if device == "cuda" and hasattr(faiss, "StandardGpuResources"):
        try:
            gpu = faiss.StandardGpuResources()
            index = faiss.index_cpu_to_gpu(gpu, 0, index)
        except RuntimeError:
            logger.exception("FAISS GPU initialization failed, using CPU")
    return model, index, rows, vectors


def load_vectors(count):
    """Map optional full-precision vectors in the same order as the FAISS IDs."""
    import numpy as np

    if not config.EMBEDDINGS.is_file():
        return None
    try:
        vectors = np.load(config.EMBEDDINGS, mmap_mode="r", allow_pickle=False)
        if vectors.shape == (count, config.CLIP_DIMENSIONS) and vectors.dtype == np.float32:
            return vectors
    except (OSError, ValueError, EOFError):
        logger.warning("Cannot read embeddings, using FAISS ranking", exc_info=True)
        return None
    logger.warning("Incompatible embedding shape or dtype, using FAISS ranking")
    return None


def hybrid_query(model, image, caption, alpha):
    def encode(value):
        return model.encode([value], convert_to_numpy=True, show_progress_bar=False)

    if alpha == 0:
        return encode(caption)
    if alpha == 1:
        return encode(image)
    return alpha * encode(image) + (1 - alpha) * encode(caption)


def clean_lines(text):
    lines = (line.strip().lstrip("•- ").strip() for line in text.splitlines())
    return [line for line in lines if line]


def format_recipe(row, caption):
    return {
        **row,
        "ingredients": clean_lines(row["ingredients"]),
        "instructions": clean_lines(row["instructions"]),
        "total_time": float(row["total_time"] or 0),
        "generated_caption": caption,
    }


def search(image, caption, k, alpha):
    import numpy as np

    with _lock:
        model, index, rows, vectors = resources()
        query = hybrid_query(model, image, caption, alpha)
        limit = min(len(rows), 100) if vectors is not None else k
        _, ids = index.search(query, limit)

    # Remove FAISS padding before indexing either the vectors or the CSV.
    candidates = np.asarray(ids[0])
    candidates = candidates[(candidates >= 0) & (candidates < len(rows))]
    if vectors is not None:
        # The compressed index approximates squared L2. Refine only the shortlist.
        distances = np.sum((vectors[candidates] - query) ** 2, axis=1)
        candidates = candidates[np.argsort(distances, kind="stable")]
    return [format_recipe(rows[i], caption) for i in candidates[:k]]
