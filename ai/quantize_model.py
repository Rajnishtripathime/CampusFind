import os

from onnxruntime.quantization import (
    quantize_dynamic,
    QuantType
)

INPUT_MODEL = "clip_vision.onnx"
OUTPUT_MODEL = "clip_vision_int8_v2.onnx"

print("Starting optimized INT8 quantization...")

quantize_dynamic(
    model_input=INPUT_MODEL,
    model_output=OUTPUT_MODEL,

    weight_type=QuantType.QUInt8,

    op_types_to_quantize=["MatMul"],

    per_channel=True,

    reduce_range=True,

    extra_options={
        "MatMulConstBOnly": True
    }
)

print("Quantization completed successfully!")

original_size = os.path.getsize(
    INPUT_MODEL
) / (1024 ** 2)

quantized_size = os.path.getsize(
    OUTPUT_MODEL
) / (1024 ** 2)

reduction = (
    (original_size - quantized_size)
    / original_size
) * 100

print(f"Original model: {original_size:.2f} MB")

print(f"Quantized model: {quantized_size:.2f} MB")

print(f"Size reduction: {reduction:.2f}%")