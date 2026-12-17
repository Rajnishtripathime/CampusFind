import torch
import torch.nn as nn
from transformers import CLIPVisionModelWithProjection

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading CLIP Vision Encoder...")

model = CLIPVisionModelWithProjection.from_pretrained(
    MODEL_NAME
)

model = model.to("cpu")
model.eval()


class CLIPVisionWrapper(nn.Module):

    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, pixel_values):

        outputs = self.model(
            pixel_values=pixel_values
        )

        features = outputs.image_embeds

        features = features / features.norm(
            dim=-1,
            keepdim=True
        )

        return features


wrapped_model = CLIPVisionWrapper(model)
wrapped_model.eval()

dummy_input = torch.randn(1, 3, 224, 224)

print("Exporting model to ONNX...")

with torch.no_grad():

    torch.onnx.export(
        wrapped_model,
        dummy_input,
        "clip_vision.onnx",
        input_names=["pixel_values"],
        output_names=["embedding"],
        opset_version=17,
        dynamo=False
    )

print("ONNX model exported successfully!")