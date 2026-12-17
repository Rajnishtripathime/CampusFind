import numpy as np
import onnxruntime as ort

from PIL import Image
from pathlib import Path

MODEL_PATH = Path(__file__).resolve().parent / "clip_vision_int8_v2.onnx"

IMAGE_SIZE = 224

MEAN = np.array(
    [0.48145466, 0.4578275, 0.40821073],
    dtype=np.float32
)

STD = np.array(
    [0.26862954, 0.26130258, 0.27577711],
    dtype=np.float32
)

print("Loading quantized CLIP Vision ONNX model...")

options = ort.SessionOptions()

options.intra_op_num_threads = 1
options.inter_op_num_threads = 1
options.enable_cpu_mem_arena = False
options.enable_mem_pattern = False

session = ort.InferenceSession(
    str(MODEL_PATH),
    sess_options=options,
    providers=["CPUExecutionProvider"]
)

print("ONNX model loaded successfully!")


def preprocess_image(image):

    image = image.convert("RGB")

    width, height = image.size

    # Resize while maintaining aspect ratio
    if width < height:
        new_width = IMAGE_SIZE
        new_height = int(height * IMAGE_SIZE / width)
    else:
        new_height = IMAGE_SIZE
        new_width = int(width * IMAGE_SIZE / height)

    image = image.resize(
        (new_width, new_height),
        Image.Resampling.BICUBIC
    )

    # Center crop
    left = (new_width - IMAGE_SIZE) // 2
    top = (new_height - IMAGE_SIZE) // 2

    image = image.crop((
        left,
        top,
        left + IMAGE_SIZE,
        top + IMAGE_SIZE
    ))

    # Convert pixels into NumPy array
    pixels = np.asarray(image, dtype=np.float32)

    # Rescale pixel values
    pixels = pixels / 255.0

    # CLIP normalization
    pixels = (pixels - MEAN) / STD

    # HWC to CHW
    pixels = np.transpose(pixels, (2, 0, 1))

    # Add batch dimension
    pixels = np.expand_dims(pixels, axis=0)

    return np.ascontiguousarray(
        pixels,
        dtype=np.float32
    )


def generate_embedding(image):

    pixel_values = preprocess_image(image)

    outputs = session.run(
        ["embedding"],
        {"pixel_values": pixel_values}
    )

    embedding = outputs[0][0]

    return embedding.tolist()