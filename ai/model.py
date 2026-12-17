import torch

from transformers import (
    CLIPVisionModelWithProjection,
    CLIPImageProcessor
)

MODEL_NAME = "openai/clip-vit-base-patch32"

device = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Loading CLIP Vision Encoder on {device}...")

model = CLIPVisionModelWithProjection.from_pretrained(
    MODEL_NAME
).to(device)

processor = CLIPImageProcessor.from_pretrained(
    MODEL_NAME
)

model.eval()

print("CLIP Vision Encoder loaded successfully")


def generate_embedding(image):

    inputs = processor(
        images=image,
        return_tensors="pt"
    ).to(device)

    with torch.inference_mode():

        outputs = model(**inputs)

        features = outputs.image_embeds

        features = features / features.norm(
            dim=-1,
            keepdim=True
        )

    return features[0].cpu().tolist()



#import torch
#from transformers import CLIPModel, CLIPProcessor

#MODEL_NAME = "openai/clip-vit-base-patch32"

#device = "cuda" if torch.cuda.is_available() else "cpu"

#print(f"Loading CLIP model on {device}...")

#model = CLIPModel.from_pretrained(MODEL_NAME).to(device)

#processor = CLIPProcessor.from_pretrained(MODEL_NAME)

#model.eval()

#print("CLIP model loaded successfully")


#def generate_embedding(image):

 #   inputs = processor(
  #      images=image,
   #     return_tensors="pt"
    #).to(device)

    #with torch.no_grad():
     #   features = model.get_image_features(**inputs)

      #  if not isinstance(features, torch.Tensor):
       #     features = features.pooler_output

    #features = features / features.norm(
     #   dim=-1,
      #  keepdim=True
    #)

    #return features[0].cpu().tolist()