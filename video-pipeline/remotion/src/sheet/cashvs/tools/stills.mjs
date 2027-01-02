// Renders a list of frames of one composition as PNG stills with ONE browser (used by strip.py: a contact sheet of
// sixty tiles no longer starts sixty browsers).
//   node stills.mjs <bundle> <composition> <outdir> <scale> <jobs> <frame> [frame ...]
import {ensureBrowser, openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {join} from 'node:path';

const [serveUrl, id, outdir, scaleArg, jobsArg, ...rest] = process.argv.slice(2);
const frames = rest.map(Number);
const scale = Number(scaleArg), jobs = Number(jobsArg);
await ensureBrowser();
const browser = await openBrowser('chrome');
try {
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser, logLevel: 'error', timeoutInMilliseconds: 900000});
  let next = 0;
  const worker = async () => {
    while (next < frames.length) {
      const frame = frames[next++];
      await renderStill({composition, serveUrl, frame, scale, output: join(outdir, `f${String(frame).padStart(6, '0')}.png`), puppeteerInstance: browser, logLevel: 'error', timeoutInMilliseconds: 900000, overwrite: true});
    }
  };
  await Promise.all(Array.from({length: Math.max(1, jobs)}, worker));
} finally {
  await browser.close({silent: true});
}
