import os
from pathlib import Path
from functools import lru_cache

import boto3
from botocore.config import Config
from dotenv import dotenv_values

PROJECT_DIR = Path(__file__).resolve().parents[3]

storage_settings = {
    **dotenv_values(PROJECT_DIR / ".env.local"),
    **os.environ,
}

BUCKET_NAME = storage_settings.get(
    "S3_BUCKET_NAME", "uploads"
)


@lru_cache(maxsize=1)
def get_storage_client():
    return boto3.client(
        "s3",
        endpoint_url=storage_settings["AWS_ENDPOINT_URL_S3"],
        aws_access_key_id=storage_settings["AWS_ACCESS_KEY_ID"],
        aws_secret_access_key=storage_settings["AWS_SECRET_ACCESS_KEY"],
        region_name=storage_settings["AWS_REGION"],
        config=Config(
            signature_version="s3v4",
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
            s3={"addressing_style": "path"}
        )
    )


def upload_image(key, content, content_type):
    get_storage_client().put_object(
        Bucket=BUCKET_NAME,
        Key=key,
        Body=content,
        ContentType=content_type
    )
    return key


def download_image(key):
    response = get_storage_client().get_object(
        Bucket=BUCKET_NAME,
        Key=key
    )
    return response["Body"].read()


def delete_image(key):
    get_storage_client().delete_object(
        Bucket=BUCKET_NAME,
        Key=key
    )
