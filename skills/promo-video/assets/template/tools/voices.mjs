// Lists the voices the speech model accepts: node tools/voices.mjs
// The list is closed and changes over time. Some names are rejected by the provider even when listed,
// so try a short sample first (npm run voice -- --only <scene>) before generating everything.
import { CONFIG } from './lib/config.mjs';
import { modelSchema } from './lib/replicate.mjs';

const schemas = await modelSchema(CONFIG.voice.model);
const voice = schemas.voice?.enum;
console.log(`${CONFIG.voice.model} voices:`, voice ? voice.join(', ') : '(no voice enum in the schema)');
