// Minimal Replicate client: run an official model and download its output.
import fs from 'fs';
import { replicateToken } from './config.mjs';

/** Runs `owner/name` with `input` and returns the first output URL. Throws with the API's message on failure. */
export async function runModel(model, input, { waitSeconds = 60, maxPolls = 90 } = {}) {
  const token = replicateToken();
  const res = await fetch(`https://api.replicate.com/v1/models/${model}/predictions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: `wait=${waitSeconds}` },
    body: JSON.stringify({ input }),
  });
  let prediction = await res.json();
  if (!res.ok) throw new Error(`Replicate API ${res.status}: ${JSON.stringify(prediction).slice(0, 600)}`);
  for (let i = 0; i < maxPolls && !['succeeded', 'failed', 'canceled'].includes(prediction.status); i++) {
    await new Promise((r) => setTimeout(r, 2000));
    prediction = await (await fetch(prediction.urls.get, { headers: { Authorization: `Bearer ${token}` } })).json();
  }
  if (prediction.status !== 'succeeded') throw new Error(`Prediction ${prediction.status}: ${prediction.error || ''}`);
  return Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
}

export async function download(url, file) {
  fs.writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
}

/** The list of values an enum input accepts (for example the voice names of a speech model). */
export async function modelSchema(model) {
  const token = replicateToken();
  const res = await fetch(`https://api.replicate.com/v1/models/${model}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Replicate API ${res.status}`);
  return (await res.json()).latest_version?.openapi_schema?.components?.schemas ?? {};
}
