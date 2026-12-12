import { pipeline, env, RawImage } from "@huggingface/transformers";
import { resolve } from "node:path";

export const FOOD_MODEL_ID = "onnx-community/swin-finetuned-food101-ONNX";
export const FOOD_MODEL_REVISION = "e5e50bfc6425aa546f3b4421ca8bd79d0dd610b8";

export type FoodPrediction = {
  label: string;
  score: number;
};

const MODEL_DTYPE = "q4";

env.cacheDir = resolve(
  process.env.FOOD_MODEL_CACHE_DIR?.trim() || ".local-model-cache",
);

let classifierPromise: ReturnType<typeof createClassifier> | undefined;

function createClassifier() {
  return pipeline("image-classification", FOOD_MODEL_ID, {
    revision: FOOD_MODEL_REVISION,
    dtype: MODEL_DTYPE,
  });
}

function getClassifier() {
  if (!classifierPromise) {
    classifierPromise = createClassifier().catch((error: unknown) => {
      classifierPromise = undefined;
      throw error;
    });
  }
  return classifierPromise;
}

export async function classifyFoodImage(imageBytes: Buffer): Promise<FoodPrediction[]> {
  const image = await RawImage.fromBlob(
    new Blob([new Uint8Array(imageBytes)]),
  );
  const classifier = await getClassifier();
  const predictions = await classifier(image, { top_k: 5 });

  return predictions.map(({ label, score }) => ({ label, score }));
}
