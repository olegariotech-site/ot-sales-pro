"""Redimensionamento e compressão determinísticos. Não edita o original."""
from pathlib import Path
from PIL import Image

source = Path(__file__).resolve().parent.parent / 'assets/images/alexandre-olegario.png'
with Image.open(source) as image:
    for width in (480, 800, 1254):
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.Resampling.LANCZOS).save(
            source.with_name(f'{source.stem}-{width}.webp'), quality=83, method=6
        )
