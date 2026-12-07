import torch
from functools import lru_cache
from transformers import CLIPModel, CLIPProcessor

MODEL_ID = "openai/clip-vit-base-patch32"

CATEGORIES = [
    ("Roads", "Road Maintenance", [
        "a damaged asphalt road with potholes",
        "a cracked road surface",
        "a road with broken pavement",
        "a damaged road surface with deep holes"
    ]),
    ("Waste", "Sanitation", [
        "an overflowing garbage bin",
        "a pile of garbage on a street",
        "uncollected municipal solid waste",
        "illegally dumped household rubbish"
    ]),
    ("Drainage", "Drainage Maintenance", [
        "a blocked stormwater drain",
        "a clogged roadside drainage channel",
        "an overflowing sewage drain",
        "a drainage channel filled with stagnant water"
    ]),
    ("Streetlights", "Electrical Maintenance", [
        "a broken streetlight",
        "a damaged street lamp pole",
        "a damaged streetlight fixture",
        "a broken public street lamp"
    ]),
    ("Water Infrastructure", "Water Supply", [
        "a leaking water supply pipe",
        "a burst municipal water pipeline",
        "a broken public water tap",
        "water leaking from a damaged pipe"
    ]),
    ("Public Facilities", "Public Works", [
        "a broken public park bench",
        "a damaged public bus stop shelter",
        "a damaged public toilet",
        "a broken public playground structure"
    ]),
    ("Unknown", "Manual Review", [
        "a portrait of a person",
        "a photograph of an animal",
        "a photograph of food",
        "an ordinary indoor household object"
    ])
]

@lru_cache(maxsize=1)
def load_model():
    model = CLIPModel.from_pretrained(
        MODEL_ID,
        local_files_only=True,
        use_safetensors=True
    )
    processor = CLIPProcessor.from_pretrained(
        MODEL_ID,
        local_files_only=True
    )
    model.eval()
    return model, processor

@lru_cache(maxsize=1)
def load_text_features():
    model, processor = load_model()

    prompts = [
        prompt
        for _, _, descriptions in CATEGORIES
        for prompt in descriptions
    ]

    inputs = processor(
        text=prompts,
        return_tensors="pt",
        padding=True
    )

    with torch.inference_mode():
        features = model.get_text_features(**inputs)

        if not isinstance(features, torch.Tensor):
            features = features.pooler_output

        features = torch.nn.functional.normalize(
            features, dim=-1
        )

    return features


def classify_image(image):
    model, processor = load_model()
    text_features = load_text_features()

    inputs = processor(
        images=image.convert("RGB"),
        return_tensors="pt"
    )

    with torch.inference_mode():
        image_features = model.get_image_features(**inputs)

        if not isinstance(image_features, torch.Tensor):
            image_features = image_features.pooler_output

        image_features = torch.nn.functional.normalize(
            image_features, dim=-1
        )

        logits = (
            model.logit_scale.exp()
            * image_features
            @ text_features.T
        )[0]

        category_logits = logits.reshape(
            len(CATEGORIES), 4
        ).max(dim=1).values

        scores = category_logits.softmax(dim=0)

    index = scores.argmax().item()
    score = scores[index].item()

    category, department, descriptions = CATEGORIES[index]

    best_prompt = logits.reshape(
        len(CATEGORIES), 4
    )[index].argmax().item()

    issue = descriptions[best_prompt]

    if score < 0.60 or category == "Unknown":
        category = "Unknown"
        issue = "Manual assessment required"
        department = "Manual Review"

    return {
        "category": category,
        "suggested_issue": issue,
        "suggested_department": department,
        "classification_score": round(score * 100, 2),
        "model": MODEL_ID,
        "requires_confirmation": True
    }

