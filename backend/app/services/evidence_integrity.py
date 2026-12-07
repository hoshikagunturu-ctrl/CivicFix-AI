import hashlib

def generate_image_hash(image_bytes: bytes) -> str:
    return hashlib.sha256(image_bytes).hexdigest()

def check_duplicate_image(
    image_bytes: bytes,
    existing_hashes: list[str]
) -> dict:
    image_hash = generate_image_hash(image_bytes)

    return {
        "image_hash": image_hash,
        "duplicate_detected": image_hash in existing_hashes,
        "method": "SHA-256"
    }

from PIL import Image
import imagehash
from io import BytesIO

def generate_perceptual_hash(image_bytes: bytes) -> str:
    with Image.open(BytesIO(image_bytes)) as image:
        return str(imagehash.phash(image.convert("RGB")))

def compare_image_hashes(
    first_hash: str,
    second_hash: str
) -> dict:
    first = imagehash.hex_to_hash(first_hash)
    second = imagehash.hex_to_hash(second_hash)

    distance = int(first - second)
    similarity = round((1 - distance / 64) * 100, 2)

    return {
        "hash_distance": distance,
        "hash_similarity": similarity,
        "possible_duplicate": distance <= 8,
        "requires_manual_review": distance <= 8,
        "method": "Perceptual Hashing"
    }


def analyze_image_evidence(image_bytes: bytes) -> dict:
    with Image.open(BytesIO(image_bytes)) as image:
        width, height = image.size

        if width * height > 25000000:
            raise ValueError("Image dimensions exceed limit")

        image_format = image.format

        if image_format not in {"JPEG", "PNG", "WEBP"}:
            raise ValueError("Unsupported image format")

        image.verify()

    return {
        "sha256": generate_image_hash(image_bytes),
        "perceptual_hash": generate_perceptual_hash(image_bytes),
        "image_format": image_format,
        "width": width,
        "height": height,
        "file_size_bytes": len(image_bytes),
        "authenticity_status": "Not verified",
        "requires_manual_review": True
    }

from PIL import ExifTags

def extract_evidence_metadata(image_bytes: bytes) -> dict:
    with Image.open(BytesIO(image_bytes)) as image:
        exif = image.getexif()

        metadata = {
            ExifTags.TAGS.get(key, key): value
            for key, value in exif.items()
        }

        details = exif.get_ifd(34665)

        capture_time = details.get(
            36867, metadata.get("DateTime")
        )

        return {
            "metadata_available": bool(exif),
            "camera_make": str(metadata.get("Make", "")),
            "camera_model": str(metadata.get("Model", "")),
            "capture_time": str(capture_time or ""),
            "software": str(metadata.get("Software", "")),
            "gps_metadata_available": 34853 in exif,
            "authenticity_status": "Not verified",
            "requires_manual_review": True
        }

from math import radians, sin, cos, sqrt, asin, isfinite
from datetime import datetime

def verify_evidence_location(
    complaint_lat: float,
    complaint_lon: float,
    evidence_lat: float,
    evidence_lon: float
) -> dict:

    for lat, lon in [
        (complaint_lat, complaint_lon),
        (evidence_lat, evidence_lon)
    ]:
        if not (
            isfinite(lat) and isfinite(lon)
            and -90 <= lat <= 90
            and -180 <= lon <= 180
        ):
            raise ValueError("Invalid coordinates")

    lat1, lon1, lat2, lon2 = map(
        radians,
        [complaint_lat, complaint_lon,
         evidence_lat, evidence_lon]
    )

    a = (
        sin((lat2 - lat1) / 2) ** 2
        + cos(lat1) * cos(lat2)
        * sin((lon2 - lon1) / 2) ** 2
    )

    distance = 6371000 * 2 * asin(sqrt(min(1, a)))

    return {
        "distance_meters": round(distance, 2),
        "location_consistent": distance <= 100,
        "requires_manual_review": True
    }


def verify_evidence_timestamp(
    complaint_time: str,
    evidence_time: str
) -> dict:

    complaint = datetime.fromisoformat(
        complaint_time.replace("Z", "+00:00")
    )

    evidence = datetime.fromisoformat(
        evidence_time.replace("Z", "+00:00")
    )

    if complaint.tzinfo is None or evidence.tzinfo is None:
        raise ValueError("Timezone required")

    return {
        "timestamp_consistent": evidence >= complaint,
        "requires_manual_review": True
    }
