from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from PIL import Image
from io import BytesIO
from urllib.parse import urlparse
import requests

from model import generate_embedding

app = FastAPI(title="College Lost and Found AI Service")


class ImageRequest(BaseModel):
    image_url: str


@app.get("/")
def home():
    return {
        "message": "AI service is running"
    }


@app.post("/embed")
def embed_image(data: ImageRequest):

    try:
        url = urlparse(data.image_url)

        if url.scheme != "https" or url.hostname != "res.cloudinary.com":
            raise HTTPException(
                status_code=400,
                detail="Only Cloudinary image URLs are allowed"
            )

        response = requests.get(
            data.image_url,
            timeout=15,
            allow_redirects=False
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=400,
                detail="Unable to download image"
            )

        image = Image.open(
            BytesIO(response.content)
        ).convert("RGB")

        embedding = generate_embedding(image)

        return {
            "success": True,
            "embedding": embedding
        }

    except HTTPException:
        raise

    except Exception as error:
        print(error)

        raise HTTPException(
            status_code=500,
            detail="Image processing failed"
        )