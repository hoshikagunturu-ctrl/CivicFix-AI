from functools import lru_cache

import torch
from PIL import Image
from transformers import (
    ViTForImageClassification,
    ViTImageProcessor
)

MODEL_NAME = "buildborderless/CommunityForensics-DeepfakeDet-ViT"


@lru_cache(maxsize=1)
def load_ai_detector():
    processor = ViTImageProcessor.from_pretrained(
        MODEL_NAME,
        local_files_only=True
    )

    model = ViTForImageClassification.from_pretrained(
        MODEL_NAME,
        local_files_only=True,
        use_safetensors=True
    ).eval()

    return processor, model


def detect_ai_generated_image(image: Image.Image) -> dict:
    processor, model = load_ai_detector()

    inputs = processor(
        images=image.convert("RGB"),
        return_tensors="pt"
    )

    with torch.inference_mode():
        logits = model(**inputs).logits
        fake_score = torch.sigmoid(logits).item()

    human_score = 1 - fake_score

    predictions = [
        {
            "label": "human",
            "score": round(human_score * 100, 2)
        },
        {
            "label": "artificial",
            "score": round(fake_score * 100, 2)
        }
    ]

    predictions.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return {
        "engine": "CivicFix AI Image Detector",
        "model": MODEL_NAME,
        "predictions": predictions,
        "authenticity_status": "Not verified",
        "requires_manual_review": True
    }
