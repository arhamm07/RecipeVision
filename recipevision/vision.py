import json
import logging
import re
from functools import lru_cache
from threading import Lock

from . import config

logger = logging.getLogger(__name__)

# Serialize access to shared model instances, including their first load.
_lock = Lock()


@lru_cache(maxsize=1)
def classifier():
    import tensorflow as tf

    logger.info("Loading food classifier")
    model = tf.keras.models.load_model(str(config.CLASSIFIER), compile=False)

    # Trace once per worker. The fixed input shape prevents per-image retracing.
    @tf.function(input_signature=[tf.TensorSpec([1, 224, 224, 3], tf.float32)])
    def predict(batch):
        return model(batch, training=False)

    return predict


@lru_cache(maxsize=1)
def captioner():
    import torch
    from transformers import BlipForConditionalGeneration, BlipProcessor

    name = config.BLIP_MODEL
    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info("Loading %s on %s", name, device)
    model = BlipForConditionalGeneration.from_pretrained(name).to(device).eval()
    return BlipProcessor.from_pretrained(name), model


@lru_cache(maxsize=1)
def food_pattern():
    """Match complete keyword phrases, including common plural forms."""
    with config.KEYWORDS.open(encoding="utf-8") as source:
        words = set(json.load(source))
    forms = set(words)
    for word in words:
        if word.endswith("y") and word[-2:] not in ("ay", "ey", "oy"):
            forms.add(word[:-1] + "ies")
        elif word.endswith(("ch", "sh", "s", "x", "tomato", "potato")):
            forms.add(word + "es")
        else:
            forms.add(word + "s")
    phrases = "|".join(re.escape(word) for word in sorted(forms))
    return re.compile(r"\b(?:" + phrases + r")\b", re.IGNORECASE)


def has_food_word(caption):
    return food_pattern().search(re.sub(r"[\s-]+", " ", caption)) is not None


def food_caption(image):
    """Return the validated caption once, or None for a non-food image."""
    import numpy as np

    pixels = np.asarray(image.resize((224, 224)), dtype=np.float32) / 255.0
    with _lock:
        score = classifier()(pixels[None])
        if np.asarray(score).item() < config.FOOD_THRESHOLD:
            return None

        import torch

        processor, model = captioner()
        with torch.inference_mode():
            inputs = processor(images=image, return_tensors="pt")
            ids = model.generate(pixel_values=inputs.pixel_values.to(model.device), max_length=config.CAPTION_LENGTH)
            caption = processor.batch_decode(ids, skip_special_tokens=True)[0].strip()
    return caption if has_food_word(caption) else None
