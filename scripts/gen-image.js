// Generates the images described in ai-prompts.md through OpenRouter.
//   bun scripts/gen-image.js <prompt number> [count=1] [--model=google/gemini-3-pro-image] [--size=2K] [--cap=3]
// OPENROUTER_API_KEY comes from .env (Bun loads it). Images and a cost log go to reference/ai/.
// --cap is the total USD across all runs (summed from the log); the script refuses to go past it.
import { mkdir, readFile, writeFile, appendFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const flag = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const [num, count = '1'] = args.filter((a) => !a.startsWith('--'));
const model = flag('model', 'google/gemini-3-pro-image');
const size = flag('size', '2K');
const cap = Number(flag('cap', '3'));
const key = process.env.OPENROUTER_API_KEY;
if (!key) throw new Error('OPENROUTER_API_KEY is missing from .env');

// The prompt, things to avoid and output size, straight from ai-prompts.md.
const section = (await readFile('ai-prompts.md', 'utf8')).split(/^## /m).find((s) => s.startsWith(`${num}.`));
if (!section) throw new Error(`No section "## ${num}." in ai-prompts.md`);
const prompt = section.match(/```\n([\s\S]*?)```/)[1].trim().replace(/\s*\n\s*/g, ' ');
const avoid = section.match(/Negative: `([^`]+)`/)?.[1];
const [w, h] = (section.match(/(\d+)×(\d+)/) ?? [0, 1, 1]).slice(1).map(Number);
const RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const off = (r) => { const [a, b] = r.split(':').map(Number); return Math.abs(Math.log(a / b / (w / h))); };
const aspect = RATIOS.reduce((best, r) => (off(r) < off(best) ? r : best));
const slug = section.split('\n')[0].replace(/^\d+\.\s*/, '').split(/[,(]/)[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

const dir = 'reference/ai';
await mkdir(dir, { recursive: true });
const log = await readFile(`${dir}/log.jsonl`, 'utf8').catch(() => '');
let spent = log.split('\n').filter(Boolean).reduce((sum, line) => sum + (JSON.parse(line).cost ?? 0), 0);

for (let i = 0; i < Number(count); i++) {
  if (spent >= cap) { console.log(`Stopped: $${spent.toFixed(3)} spent, cap is $${cap}.`); break; }
  const t0 = Date.now();
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: avoid ? `${prompt}\n\nAvoid: ${avoid}.` : prompt }],
      modalities: ['image', 'text'],
      image_config: { aspect_ratio: aspect, image_size: size },
      usage: { include: true },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${data.error?.message ?? JSON.stringify(data).slice(0, 300)}`);
  // ponytail: an unknown cost counts as $0.25 against the cap, so a missing figure never lets spending run on
  const cost = data.usage?.cost ?? null;
  spent += cost ?? 0.25;
  const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  const file = url ? `${dir}/${num}-${slug}-${Date.now()}.png` : null;
  if (url) await writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
  const entry = { time: new Date().toISOString(), prompt: num, model, aspect, size, cost, file, usage: data.usage };
  await appendFile(`${dir}/log.jsonl`, JSON.stringify(entry) + '\n');
  console.log(`${file ?? 'NO IMAGE: ' + (data.choices?.[0]?.message?.content ?? '').slice(0, 200)}`);
  console.log(`  cost $${cost ?? '?'} | tokens ${JSON.stringify(data.usage?.completion_tokens_details ?? data.usage)} | ${((Date.now() - t0) / 1000).toFixed(0)}s | total spent $${spent.toFixed(3)} of $${cap}`);
}
