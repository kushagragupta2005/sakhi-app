import * as tf from "@tensorflow/tfjs";


let model;
let trainingSummary = {
  samples: 0,
  epochs: 0,
  accuracy: 0,
  loss: 0,
};

const clamp01 = (value) => Math.max(0, Math.min(1, value));

function syntheticRiskRule([offRoute, night, speedDrop, secluded]) {
  const base =
    0.08 +
    offRoute * 0.25 +
    night * 0.2 +
    speedDrop * 0.22 +
    secluded * 0.23 +
    offRoute * secluded * 0.13 +
    night * secluded * 0.1 +
    offRoute * speedDrop * 0.08;

  const noise = Math.random() * 0.14 - 0.07;
  return clamp01(base + noise);
}

export function createModel() {
  model = tf.sequential({
    layers: [
      tf.layers.dense({
        inputShape: [4],
        units: 10,
        activation: "relu",
        kernelInitializer: "heNormal",
      }),
      tf.layers.dense({ units: 8, activation: "relu" }),
      tf.layers.dense({ units: 1, activation: "sigmoid" }),
    ],
  });

  model.compile({
    optimizer: tf.train.adam(0.035),
    loss: "meanSquaredError",
    metrics: ["binaryAccuracy"],
  });

  return model;
}

export function generateDemoData(sampleCount = 900) {
  const xs = [];
  const ys = [];

  for (let i = 0; i < sampleCount; i += 1) {
    const features = [
      Math.random() > 0.63 ? 1 : 0,
      Math.random() > 0.58 ? 1 : 0,
      Math.random() > 0.62 ? 1 : 0,
      Math.random() > 0.66 ? 1 : 0,
    ];

    xs.push(features);
    ys.push([syntheticRiskRule(features)]);
  }

  return { xs, ys };
}

export async function trainModel({ sampleCount = 900, epochs = 55, onEpoch } = {}) {
  if (!model) createModel();

  await tf.ready();
  const data = generateDemoData(sampleCount);
  const xsTensor = tf.tensor2d(data.xs, [sampleCount, 4]);
  const ysTensor = tf.tensor2d(data.ys, [sampleCount, 1]);

  const history = await model.fit(xsTensor, ysTensor, {
    epochs,
    batchSize: 32,
    shuffle: true,
    validationSplit: 0.15,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        trainingSummary = {
          samples: sampleCount,
          epochs: epoch + 1,
          accuracy: Number(logs.binaryAccuracy || logs.acc || 0),
          loss: Number(logs.loss || 0),
        };
        if (onEpoch) onEpoch(trainingSummary);
        await tf.nextFrame();
      },
    },
  });

  const finalAccuracy =
    history.history.binaryAccuracy?.at(-1) ?? history.history.acc?.at(-1) ?? trainingSummary.accuracy;
  const finalLoss = history.history.loss?.at(-1) ?? trainingSummary.loss;

  trainingSummary = {
    samples: sampleCount,
    epochs,
    accuracy: Number(finalAccuracy || 0),
    loss: Number(finalLoss || 0),
  };

  xsTensor.dispose();
  ysTensor.dispose();

  return trainingSummary;
}

export function predictRisk(input) {
  if (!model) {
    throw new Error("Sakhi AI model has not been created yet.");
  }

  return tf.tidy(() => {
    const tensor = tf.tensor2d([input], [1, 4]);
    const prediction = model.predict(tensor);
    return Number(prediction.dataSync()[0]);
  });
}

export function getRiskLevel(probability) {
  if (probability >= 0.7) {
    return {
      id: "high",
      label: "High",
      status: "SOS recommended",
      color: "#ef4444",
      description: "Multiple risk signals match dangerous historical patterns.",
    };
  }

  if (probability >= 0.38) {
    return {
      id: "medium",
      label: "Medium",
      status: "Warning active",
      color: "#f59e0b",
      description: "Some unusual movement or context has been detected.",
    };
  }

  return {
    id: "safe",
    label: "Safe",
    status: "Normal route",
    color: "#10b981",
    description: "Current context looks similar to safe routine patterns.",
  };
}

export function getRiskInsight(context, probability) {
  const reasons = [];

  if (context.routeDeviation >= 3) reasons.push("route deviation is high");
  else if (context.routeDeviation > 0) reasons.push("route deviation is slightly unusual");

  if (context.hour >= 21 || context.hour < 5) reasons.push("it is late at night");
  if (context.speed < 0.8) reasons.push("movement has slowed down");
  if (context.areaType === "secluded") reasons.push("the area is marked as secluded");
  if (context.areaType === "quiet") reasons.push("the area is quieter than usual");

  if (reasons.length === 0) {
    return "Sakhi AI sees a familiar route, normal walking speed, and a public campus area. Risk remains low.";
  }

  const score = Math.round(probability * 100);
  return `Sakhi AI raised the score to ${score}% because ${reasons.join(", ")}.`;
}

export function getTrainingSummary() {
  return trainingSummary;
}
