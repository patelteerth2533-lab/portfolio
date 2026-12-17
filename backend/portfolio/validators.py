from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


def validate_image_upload(file):
    """Check size, then verify the real file content with Pillow (not just the extension)."""
    if file.size > settings.MAX_IMAGE_UPLOAD_BYTES:
        raise ValidationError("Image must be 5 MB or smaller.")
    try:
        file.seek(0)
        with Image.open(file) as img:
            img.verify()
            fmt = img.format
        file.seek(0)
    except Exception as exc:
        raise ValidationError("Upload is not a valid image.") from exc
    if fmt not in ALLOWED_IMAGE_FORMATS:
        raise ValidationError("Only JPEG, PNG, or WebP images are allowed.")


def validate_pdf_upload(file):
    """Check size and the %PDF magic bytes."""
    if file.size > settings.MAX_RESUME_UPLOAD_BYTES:
        raise ValidationError("Resume must be 5 MB or smaller.")
    file.seek(0)
    header = file.read(5)
    file.seek(0)
    if header != b"%PDF-":
        raise ValidationError("Resume must be a valid PDF file.")
