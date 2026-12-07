from io import BytesIO

from fastapi import APIRouter, File, UploadFile, HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError

from app.services.image_classifier import classify_image

router = APIRouter(prefix="/api", tags=["AI Classification"])

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_PIXELS = 25_000_000

@router.post("/classify")
def classify_infrastructure(file: UploadFile = File(...)):
    if file.content_type not in [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]:
        raise HTTPException(
            status_code=415,
            detail="Only JPEG, PNG and WebP images are supported."
        )

    contents = file.file.read(MAX_FILE_SIZE + 1)

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 10 MB."
        )

    try:
        with Image.open(BytesIO(contents)) as source:
            if source.width * source.height > MAX_PIXELS:
                raise HTTPException(
                    status_code=413,
                    detail="Image dimensions are too large."
                )
            if source.format not in ["JPEG", "PNG", "WEBP"]:
                raise HTTPException(
                    status_code=415,
                    detail="Unsupported image format."
                )
            image = ImageOps.exif_transpose(source).convert("RGB")

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image."
        )

    return classify_image(image)
