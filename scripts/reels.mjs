/**
 * Turns finished films into streams the site can play from plain static files.
 *
 *   node scripts/reels.mjs <folder with the masters> [slug …]      # all, or only the ones named
 *   node scripts/reels.mjs <folder> montage-six --poster 58       # a showreel, and its poster's second
 *
 * A product's poster and the moments of its quick reel are chosen in content/works/<slug>.json, under "film".
 * Finished streams are kept, so running it again only redraws the stills, the quick reel and the manifest.
 *
 * Needs ffmpeg with libsvtav1, libx265 and libwebp: on the PATH, or its folder in FFMPEG_DIR.
 *
 * Why streams: Cloudflare serves the Worker's static files whole. It ignores Range requests, which Safari needs to
 * play a video file at all and every browser needs to seek, and it refuses files over 25 MiB. So each film is cut into
 * four-second pieces (HLS), each an ordinary static file.
 *
 * What it writes, to public/films/<slug>-<hash>/ :
 *   wide-av1/ wide-hevc/ wide-h264/   16:9 pictures: 1440p60, 1440p60 for Apple, 720p30 for old browsers and data saver
 *   tall-av1/ tall-hevc/              9:16 pictures for a phone held upright
 *   sound/                            the soundtrack, shared by all of them
 *   *.m3u8                            one playlist per picture, which adds the sound
 *   title-<seconds × 100>/            the title card, 16:9 and 9:16, at two sizes each
 *   frames.webp                       a picture a second for the scrubber
 *   reel-<hash>/                      the quick reel: eight silent seconds cut from the caption-free film, for cards.
 *                                     AV1, HEVC and H.264, each fetched whole, and its first frame at two sizes
 *
 * The hash comes from the master and the recipe, so a new cut gets a new address and browsers may keep the old one
 * for ever. lib/reels.json says where everything is.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "films");
const MANIFEST = path.join(ROOT, "lib", "reels.json");
/** Change it when the recipe below changes in a way that should reach visitors. */
const RECIPE = 1;
/** Seconds in one piece, and in one group of pictures. A seek decodes at most one group. */
const PIECE = 4, GROUP = 2;

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const posterAt = flag("--poster");
/** The films of many products together, by the name of their master. */
const SHOWREELS = { "montage-street": "montage", "montage-six": "montage-six" };
/** What a master is called after its product: the long film of the first fifteen, the half-minute one of those since. */
const CUTS = ["tour", "film"];
const [source, ...only] = args;
if (!source) { console.error("Which folder are the films in?  node scripts/reels.mjs <folder> [slug …]"); process.exit(1); }

const bin = (name) => (process.env.FFMPEG_DIR ? path.join(process.env.FFMPEG_DIR, name) : name);
const run = (name, list, cwd) => {
  const r = spawnSync(bin(name), list, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${name} failed:\n${r.stderr.slice(-1500)}`);
  return r.stdout;
};
const ffmpeg = (list, cwd) => run("ffmpeg", ["-v", "error", "-y", ...list], cwd);
const probe = (file, what) => run("ffprobe", ["-v", "error", ...what, "-of", "csv=p=0", file]).trim().split(/\s+/)[0];

/** The films are drawn in sRGB. Saying so keeps every browser from guessing. */
const COLOUR = ["-color_primaries", "bt709", "-color_trc", "iec61966-2-1", "-colorspace", "bt709", "-color_range", "tv"];
/**
 * `late`: x264 and x265 reorder frames, so their first picture is stamped two frames after zero. Starting two frames
 * into the film puts every picture back at its own time, on the beat of the soundtrack.
 */
const PICTURES = {
  "wide-av1": { from: "wide", w: 2560, h: 1440, fps: 60, codecs: "av01.0.12M.10", args: (g) => ["-pix_fmt", "yuv420p10le", "-c:v", "libsvtav1", "-preset", "4", "-crf", "42", "-g", g, "-svtav1-params", "tune=0:scd=0"] },
  "wide-hevc": { from: "wide", w: 2560, h: 1440, fps: 60, codecs: "hvc1.2.4.L150.B0", late: 2, args: (g) => ["-pix_fmt", "yuv420p10le", "-c:v", "libx265", "-preset", "medium", "-crf", "27", "-tag:v", "hvc1", "-x265-params", `keyint=${g}:min-keyint=${g}:scenecut=0:open-gop=0:level-idc=5.0:high-tier=0:log-level=none`] },
  "wide-h264": { from: "wide", w: 1280, h: 720, fps: 30, codecs: "avc1.64001f", late: 2, args: (g) => ["-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-profile:v", "high", "-level", "3.1", "-g", g, "-keyint_min", g, "-sc_threshold", "0"] },
  "tall-av1": { from: "tall", w: 1080, h: 1920, fps: 60, codecs: "av01.0.09M.10", args: (g) => ["-pix_fmt", "yuv420p10le", "-c:v", "libsvtav1", "-preset", "4", "-crf", "44", "-g", g, "-svtav1-params", "tune=0:scd=0"] },
  "tall-hevc": { from: "tall", w: 1080, h: 1920, fps: 60, codecs: "hvc1.2.4.L123.B0", late: 2, args: (g) => ["-pix_fmt", "yuv420p10le", "-c:v", "libx265", "-preset", "medium", "-crf", "28", "-tag:v", "hvc1", "-x265-params", `keyint=${g}:min-keyint=${g}:scenecut=0:open-gop=0:level-idc=4.1:high-tier=0:log-level=none`] },
};
const SOUND = "mp4a.40.2";
/** The quick reel's versions. Cards show it from 350 to 700 pixels wide, on screens of up to twice that. */
const REELS = {
  "av1.mp4": { w: 1440, h: 960, fps: 60, args: ["-pix_fmt", "yuv420p10le", "-c:v", "libsvtav1", "-preset", "3", "-crf", "34", "-g", "240", "-svtav1-params", "tune=0"] },
  "hevc.mp4": { w: 1440, h: 960, fps: 60, args: ["-pix_fmt", "yuv420p10le", "-c:v", "libx265", "-preset", "slow", "-crf", "26", "-tag:v", "hvc1", "-x265-params", "log-level=none"] },
  "h264.mp4": { w: 960, h: 640, fps: 30, args: ["-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryslow", "-crf", "23"] },
};
/** Seconds each moment of a quick reel lasts. */
const MOMENT = 2;
/** Bars in the drawing of the soundtrack that the player uses as its timeline. */
const BARS = 240;
const pieces = ["-f", "hls", "-hls_time", String(PIECE), "-hls_playlist_type", "vod", "-hls_segment_type", "fmp4", "-hls_flags", "independent_segments", "-hls_fmp4_init_filename", "init.mp4", "-hls_segment_filename", "%03d.m4s", "index.m3u8"];

const bytes = (dir) => fs.readdirSync(dir).reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
/** Bits a second: the busiest piece, and the average. A playlist has to state both. */
function rates(dir, seconds) {
  const text = fs.readFileSync(path.join(dir, "index.m3u8"), "utf8");
  const list = [...text.matchAll(/#EXTINF:([\d.]+),\s*\n(\S+)/g)].map((m) => ({ s: +m[1], bits: fs.statSync(path.join(dir, m[2])).size * 8 }));
  return { peak: Math.ceil(Math.max(...list.filter((p) => p.s > 0.5).map((p) => p.bits / p.s))), mean: Math.ceil(list.reduce((n, p) => n + p.bits, 0) / seconds), pieces: list.length };
}

/** How loud the film is along its length: one base-36 digit a bar, for the player to draw. */
function wave(file) {
  const r = spawnSync(bin("ffmpeg"), ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg failed:\n${r.stderr}`);
  const samples = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 1), each = samples.length / BARS;
  const loud = Array.from({ length: BARS }, (_, i) => {
    let sum = 0;
    const from = Math.floor(i * each), to = Math.floor((i + 1) * each);
    for (let n = from; n < to; n++) sum += samples[n] ** 2;
    return Math.sqrt(sum / (to - from));
  });
  // Between a quiet bar and a loud one, so a steady mix still shows its beats and breaks.
  const sorted = [...loud].sort((a, b) => a - b), top = sorted[Math.floor(BARS * 0.98)] || 1, floor = sorted[Math.floor(BARS * 0.06)] * 0.8;
  return loud.map((v) => Math.round(Math.min(1, Math.max(0, (v - floor) / (top - floor))) ** 1.35 * 35).toString(36)).join("");
}

/** Four moments of the caption-free film, cropped to 3:2 where each one looks, straight from one to the next. */
/** From the cut without captions where there is one, else from the film itself. */
function quickReel(home, slug, wide, moments) {
  const name = fs.readdirSync(source).find((f) => f.startsWith(`${slug}-pure-16x9-`) && f.endsWith(".mp4")) ?? path.basename(wide);
  if (!moments?.length) return undefined;
  const from = path.join(source, name);
  const mark = createHash("sha256").update(JSON.stringify([RECIPE, name, fs.statSync(from).size, moments, REELS])).digest("hex").slice(0, 6);
  const dir = `reel-${mark}`, at = path.join(home, dir), half = path.join(home, `.${dir}`);
  if (!fs.existsSync(at)) {
    fs.rmSync(half, { recursive: true, force: true });
    fs.mkdirSync(half, { recursive: true });
    const cut = (w, h, fps) => [
      ...moments.flatMap((m) => ["-ss", String(m.at), "-t", String(MOMENT), "-i", from]),
      "-filter_complex",
      moments.map((m, i) => `[${i}:v]fps=${fps},crop=ih*3/2:ih:(iw-ow)*${m.focus}:0,scale=${w}:${h}:flags=lanczos,setsar=1,trim=end_frame=${MOMENT * fps},setpts=PTS-STARTPTS[v${i}]`).join(";") + `;${moments.map((_, i) => `[v${i}]`).join("")}concat=n=${moments.length}:v=1[v]`,
      "-map", "[v]",
    ];
    for (const [file, p] of Object.entries(REELS)) ffmpeg([...cut(p.w, p.h, p.fps), ...p.args, ...COLOUR, "-movflags", "+faststart", path.join(half, file)]);
    // The first frame, taken from the source, so the still turns into the clip without a jump.
    for (const [file, w, h, q] of [["still.webp", 1440, 960, 84], ["small.webp", 720, 480, 82]]) ffmpeg(["-ss", String(moments[0].at), "-i", from, "-frames:v", "1", "-vf", `crop=ih*3/2:ih:(iw-ow)*${moments[0].focus}:0,scale=${w}:${h}:flags=lanczos`, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", "-preset", "picture", path.join(half, file)]);
    fs.renameSync(half, at);
    console.log(`  ${path.basename(home)}/${dir}  ${Object.keys(REELS).map((f) => `${f} ${(fs.statSync(path.join(at, f)).size / 1e6).toFixed(2)} MB`).join(", ")}`);
  }
  for (const d of fs.readdirSync(home)) if (/^\.?reel-/.test(d) && d !== dir) fs.rmSync(path.join(home, d), { recursive: true, force: true });
  return dir;
}

const readManifest = () => (fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {});
const masters = fs.readdirSync(source).flatMap((file) => {
  const name = file.match(/^(.+)-16x9-.*\.mp4$/)?.[1];
  const cut = CUTS.find((c) => name?.endsWith(`-${c}`));
  const slug = SHOWREELS[name] ?? (cut && !name.startsWith("montage-") ? name.slice(0, -cut.length - 1) : undefined);
  return slug ? [{ slug, name, wide: path.join(source, file) }] : [];
});
const jobs = masters.filter((m) => !only.length || only.includes(m.slug));
if (!jobs.length) { console.error(`No film of ${only.join(", ") || "anything"} in ${source}.`); process.exit(1); }

for (const { slug, name: master, wide } of jobs) {
  const tallName = fs.readdirSync(source).find((f) => f.startsWith(`${master}-9x16-`) && f.endsWith(".mp4"));
  const files = { wide, tall: tallName && path.join(source, tallName) };
  const seconds = +probe(wide, ["-select_streams", "v", "-show_entries", "stream=duration"]);
  const mark = createHash("sha256").update([RECIPE, ...Object.values(files).filter(Boolean).map((f) => { const s = fs.statSync(f); return `${path.basename(f)}:${s.size}`; })].join("|")).digest("hex").slice(0, 8);
  const dir = `${slug}-${mark}`, home = path.join(OUT, dir);
  fs.mkdirSync(home, { recursive: true });
  const began = Date.now(), sizes = {};
  const story = path.join(ROOT, "content", "works", `${slug}.json`);
  const film = fs.existsSync(story) ? JSON.parse(fs.readFileSync(story, "utf8")).film : undefined;

  const sound = path.join(home, "sound");
  if (!fs.existsSync(path.join(sound, "index.m3u8"))) {
    fs.mkdirSync(sound, { recursive: true });
    // Already AAC at a sensible rate: copied, not squeezed a second time.
    ffmpeg(["-i", wide, "-vn", "-c:a", "copy", ...pieces], sound);
  }
  const heard = rates(sound, seconds);
  sizes.sound = bytes(sound);

  for (const [name, p] of Object.entries(PICTURES)) {
    const master = files[p.from];
    if (!master) continue;
    const at = path.join(home, name), half = path.join(home, `.${name}`);
    if (!fs.existsSync(path.join(at, "index.m3u8"))) {
      // Written beside its final place and moved when whole, so a stopped run never leaves half a stream behind.
      fs.rmSync(half, { recursive: true, force: true });
      fs.mkdirSync(half, { recursive: true });
      const t = Date.now();
      ffmpeg([...(p.late ? ["-ss", String(p.late / p.fps)] : []), "-i", master, "-an", "-vf", `fps=${p.fps},scale=${p.w}:${p.h}:flags=lanczos`, ...p.args(String(p.fps * GROUP)), ...COLOUR, ...pieces], half);
      fs.renameSync(half, at);
      console.log(`  ${dir}/${name}  ${(bytes(at) / 1e6).toFixed(1)} MB in ${Math.round((Date.now() - t) / 1000)} s`);
    }
    const seen = rates(at, seconds);
    sizes[name] = bytes(at);
    fs.writeFileSync(path.join(home, `${name}.m3u8`), [
      "#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS",
      `#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="sound",NAME="Soundtrack",DEFAULT=YES,AUTOSELECT=YES,CHANNELS="2",URI="sound/index.m3u8"`,
      `#EXT-X-STREAM-INF:BANDWIDTH=${seen.peak + heard.peak},AVERAGE-BANDWIDTH=${seen.mean + heard.mean},CODECS="${p.codecs},${SOUND}",RESOLUTION=${p.w}x${p.h},FRAME-RATE=${p.fps.toFixed(3)},VIDEO-RANGE=SDR,AUDIO="sound"`,
      `${name}/index.m3u8`, "",
    ].join("\n"));
  }

  const still = +(posterAt ?? film?.poster ?? readManifest()[slug]?.poster ?? 2);
  const webp = (q) => ["-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", "-preset", "picture"];
  // Each poster at two sizes: the player's, and a small one for shelves and phones.
  const posters = [["poster", wide, 1920, 1080], ["poster-small", wide, 960, 540], ["poster-tall", files.tall, 1080, 1920], ["poster-tall-small", files.tall, 720, 1280]];
  const title = `title-${Math.round(still * 100)}`;
  if (!fs.existsSync(path.join(home, title))) {
    const half = path.join(home, `.${title}`);
    fs.rmSync(half, { recursive: true, force: true });
    fs.mkdirSync(half);
    for (const [name, from, w, h] of posters) if (from) ffmpeg(["-ss", String(still), "-i", from, "-frames:v", "1", "-vf", `scale=${w}:${h}:flags=lanczos`, ...webp(84), path.join(half, `${name}.webp`)]);
    fs.renameSync(half, path.join(home, title));
  }
  // One picture a second for the scrubber, ten to a row.
  const frames = Math.floor(seconds);
  if (!fs.existsSync(path.join(home, "frames.webp"))) ffmpeg(["-i", wide, "-frames:v", "1", "-vf", `fps=1,scale=256:144:flags=lanczos,tile=10x${Math.ceil(frames / 10)}`, ...webp(70), path.join(home, "frames.webp")]);
  // Title cards of an earlier choice, and what earlier versions of this script made: nothing shows them any more.
  for (const f of fs.readdirSync(home)) if ((/^\.?title-/.test(f) && f !== title) || /^(preview\.mp4|poster.*\.webp)$/.test(f)) fs.rmSync(path.join(home, f), { recursive: true, force: true });
  const reel = quickReel(home, slug, wide, film?.moments);

  // Read again just before writing, so two runs side by side keep each other's films.
  const manifest = readManifest();
  manifest[slug] = { dir, seconds: +seconds.toFixed(3), poster: still, frames, tall: Boolean(files.tall), wave: wave(wide), rate: Object.fromEntries(Object.keys(PICTURES).filter((n) => sizes[n]).map((n) => [n, rates(path.join(home, n), seconds).mean + heard.mean])), ...(reel && { reel }) };
  fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 2) + "\n");
  // Earlier cuts of the same film are no longer pointed at.
  for (const d of fs.readdirSync(OUT)) if (d !== dir && d.slice(0, -9) === slug && /-[0-9a-f]{8}$/.test(d)) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });

  const total = Object.values(sizes).reduce((a, b) => a + b, 0), was = Object.values(files).filter(Boolean).reduce((n, f) => n + fs.statSync(f).size, 0);
  console.log(`${dir}  ${seconds.toFixed(1)} s, ${(was / 1e6).toFixed(0)} MB → ${(total / 1e6).toFixed(1)} MB  (${Object.entries(sizes).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`).join(", ")})  in ${Math.round((Date.now() - began) / 1000)} s`);
}
