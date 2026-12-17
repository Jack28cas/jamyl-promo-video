import { Config } from '@remotion/cli/config';

// Remotion downloads its own Chrome the first time it renders.
// Set CHROME_PATH to reuse a browser you already have.
if (process.env.CHROME_PATH) Config.setBrowserExecutable(process.env.CHROME_PATH);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(Number(process.env.RENDER_CONCURRENCY || 3));
