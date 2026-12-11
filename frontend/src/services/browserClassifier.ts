import * as ort from "onnxruntime-web";

ort.env.wasm.numThreads = 1;


const categories = [
  ["Roads", "Road Maintenance"],
  ["Waste", "Sanitation"],
  ["Drainage", "Drainage Maintenance"],
  ["Streetlights", "Electrical Maintenance"],
  ["Water Infrastructure", "Water Supply"],
  ["Public Facilities", "Public Works"],
  ["Unknown", "Manual Review"],
];

let session: Promise<ort.InferenceSession> | undefined;

export async function classifyImage(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");

  canvas.width = 224;
  canvas.height = 224;

  const ctx = canvas.getContext("2d")!;
  const side = Math.min(image.width, image.height);

  ctx.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side, side,
    0, 0, 224, 224
  );

  image.close();

  const pixels = ctx.getImageData(0, 0, 224, 224).data;
  const size = 224 * 224;
  const input = new Float32Array(3 * size);

  const mean = [0.48145466, 0.4578275, 0.40821073];
  const std = [0.26862954, 0.26130258, 0.27577711];

  for (let i = 0; i < size; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * size + i] =
        (pixels[i * 4 + c] / 255 - mean[c]) / std[c];
    }
  }

  session ??= ort.InferenceSession.create(
    "/models/civicfix_clip_int8.onnx",
    { executionProviders: ["wasm"] }
  ).catch(error => {
    session = undefined;
    throw error;
  });

  const model = await session;

  const output = await model.run({
    pixel_values: new ort.Tensor(
      "float32", input, [1, 3, 224, 224]
    )
  });

  const logits = Array.from(
    output.logits.data as Float32Array
  );

  const scores = categories.map((_, i) =>
    Math.max(...logits.slice(i * 4, i * 4 + 4))
  );

  const max = Math.max(...scores);
  const exp = scores.map(s => Math.exp(s - max));
  const total = exp.reduce((a, b) => a + b, 0);
  const index = scores.indexOf(max);
  const confidence = exp[index] / total;

  const unknown = confidence < 0.60 || index === 6;

  return {
    category: unknown ? "Unknown" : categories[index][0],
    suggested_issue: unknown
      ? "Manual assessment required"
      : categories[index][0] + " issue detected",
    suggested_department: unknown
      ? "Manual Review"
      : categories[index][1],
    classification_score: Math.round(confidence * 10000) / 100,
    model: "openai/clip-vit-base-patch32",
    requires_confirmation: true
  };
}
