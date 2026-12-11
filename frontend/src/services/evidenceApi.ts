import * as ort from "onnxruntime-web";

ort.env.wasm.numThreads = 1;


export interface EvidencePrediction {
  label: string;
  score: number;
}

export interface EvidenceDetectionResult {
  engine: string;
  model: string;
  predictions: EvidencePrediction[];
  authenticity_status: string;
  requires_manual_review: boolean;
}

let session: Promise<ort.InferenceSession> | undefined;

export async function detectImageEvidence(
  file: File
): Promise<EvidenceDetectionResult> {

  const image = await createImageBitmap(file);

  const scale = 440 / Math.min(image.width, image.height);
  const width = Math.floor(image.width * scale);
  const height = Math.floor(image.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 384;

  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(
    image,
    -Math.floor((width - 384) / 2),
    -Math.floor((height - 384) / 2),
    width,
    height
  );

  image.close();

  const pixels = ctx.getImageData(0, 0, 384, 384).data;
  const size = 384 * 384;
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
    "/models/civicfix_evidence_int8.onnx",
    { executionProviders: ["wasm"] }
  ).catch(error => {
    session = undefined;
    throw error;
  });

  const model = await session;

  const output = await model.run({
    pixel_values: new ort.Tensor(
      "float32", input, [1, 3, 384, 384]
    )
  });

  const fake = Number(output.fake_score.data[0]);

  if (!Number.isFinite(fake) || fake < 0 || fake > 1) {
    throw new Error("Invalid evidence score.");
  }

  const predictions = [
    {
      label: "human",
      score: Math.round((1 - fake) * 10000) / 100
    },
    {
      label: "artificial",
      score: Math.round(fake * 10000) / 100
    }
  ].sort((a, b) => b.score - a.score);

  return {
    engine: "CivicFix AI Image Detector",
    model: "buildborderless/CommunityForensics-DeepfakeDet-ViT",
    predictions,
    authenticity_status: "Not verified",
    requires_manual_review: true
  };
}
