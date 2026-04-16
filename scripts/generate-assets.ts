/**
 * 컨셉 에셋 부트스트랩 스크립트.
 *
 *   npx tsx scripts/generate-assets.ts
 *   npx tsx scripts/generate-assets.ts --only=planet_cat_star
 *   npx tsx scripts/generate-assets.ts --force            (이미 있는 파일도 재생성)
 *
 * 결과 파일:
 *   public/generated/{slug}.png
 *   public/generated/manifest.json   (slug → { url, prompt, kind, createdAt })
 *
 * 키: .env.local 의 GEMINI_API_KEY (Next 의 env 로더를 직접 import)
 */
import { writeFile, mkdir, readFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvConfig } from "@next/env";

// ── env 로드 (Next.js 는 dev/build 에서 자동 로드하지만 스크립트는 수동) ──
const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
loadEnvConfig(projectRoot);

// gemini 모듈은 main() 안에서 동적 import — top-level await 회피 (CJS 호환)

// ── 생성 대상 카탈로그 ────────────────────────────────────
type AssetKind =
  | "planet"
  | "character"
  | "background"
  | "ui"
  | "logo"
  | "concept";

interface AssetSeed {
  slug: string;
  kind: AssetKind;
  prompt: string;
  aspectRatio?: string;
}

const SEEDS: AssetSeed[] = [
  // ── 행성 (planet.png 룩) ──
  {
    slug: "planet_cat_star",
    kind: "planet",
    aspectRatio: "1:1",
    prompt:
      "A friendly stylized cartoon planet 'Cat Star' floating in deep space, soft pastel violet and cyan gradient, with a thin tilted Saturn-like ring of icy dust. Subtle glowing atmosphere, hand-painted gouache texture, isolated on transparent background, cute mascot game asset, centered composition, clean rim light, no text, no watermark.",
  },
  {
    slug: "planet_carbose",
    kind: "planet",
    aspectRatio: "1:1",
    prompt:
      "A stylized desert planet 'Carbose' with sandy dune bands in mint green and warm yellow gradient, floating in space. Subtle moon dust ring, soft painterly gouache texture, isolated centered composition, mobile game UI asset, no text, no watermark.",
  },
  {
    slug: "planet_kepler_186f",
    kind: "planet",
    aspectRatio: "1:1",
    prompt:
      "A stylized earth-like exoplanet 'Kepler-186f' with coral pink continents and orange oceans, soft glow, painterly gouache texture, mobile visual novel asset, isolated centered composition on dark transparent background, no text, no watermark.",
  },

  // ── 캐릭터 (character.png 룩 — 둥근 아바타) ──
  {
    slug: "character_heyne",
    kind: "character",
    aspectRatio: "1:1",
    prompt:
      "Round circular avatar portrait of 'Heyne', a soft-spoken young woman with mint cyan hair and gentle eyes, wearing a futuristic spacesuit collar with cat-ear decoration. Visual novel character art, anime semi-realistic style, warm soft lighting, head-and-shoulders inside a perfect circle frame, clean background, no text, no watermark.",
  },
  {
    slug: "character_director",
    kind: "character",
    aspectRatio: "1:1",
    prompt:
      "Round circular avatar portrait of 'The Director', a mysterious shadowy figure in a dark violet hooded coat, half of the face hidden in purple shadow, glowing faint indigo eyes. Visual novel character art, anime semi-realistic style, head-and-shoulders inside a perfect circle frame, clean background, no text, no watermark.",
  },
  {
    slug: "character_luke",
    kind: "character",
    aspectRatio: "1:1",
    prompt:
      "Round circular avatar portrait of 'Luke', a cheeky young engineer with messy blond hair, amber goggles pushed up on his forehead, smudge of grease on his cheek, wearing a yellow utility jumpsuit. Visual novel character art, anime semi-realistic style, head-and-shoulders inside a perfect circle frame, clean background, no text, no watermark.",
  },
  {
    slug: "character_fold",
    kind: "character",
    aspectRatio: "1:1",
    prompt:
      "Round circular avatar portrait of 'Fold', a mysterious androgynous NPC with long pink-magenta hair, soft melancholic expression, wearing a translucent rose-colored cloak. Visual novel character art, anime semi-realistic style, head-and-shoulders inside a perfect circle frame, clean background, no text, no watermark.",
  },
  {
    slug: "character_unknown",
    kind: "character",
    aspectRatio: "1:1",
    prompt:
      "Round circular silhouette avatar of an unknown locked character, faceless dark gray figure with a single glowing white question mark, mysterious aura, head-and-shoulders inside a perfect circle frame, dark gradient background, no text, no watermark.",
  },

  // ── 배경 (explorer.png 매칭) ──
  {
    slug: "bg_cat_star_city",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Side-scrolling visual novel background, neon-lit alien city street on Cat Star planet at dusk, soft cyan-and-violet glow, retro futuristic shopfronts with cat-themed signs (no readable text), painterly anime background art, mobile portrait composition, atmospheric depth, no characters.",
  },
  {
    slug: "bg_cat_star_lab",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Visual novel background, sleek alien research laboratory interior on Cat Star planet, glowing blue control panels, holographic floating displays, polished white floor reflecting violet ambient light, painterly anime background art, mobile portrait composition, atmospheric depth, no characters.",
  },
  {
    slug: "bg_carbose_outskirts",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Visual novel background, vast sandy outskirts of Carbose moon cluster at golden hour, distant rocky satellites in the sky, low warm dunes, painterly anime style, mobile portrait composition, atmospheric haze, no characters.",
  },
  {
    slug: "bg_carbose_city",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Visual novel background, dusty desert town on planet Carbose at twilight, low adobe-like buildings glowing with warm window lights, sand drifting through narrow streets, painterly anime style, mobile portrait composition, no characters.",
  },
  {
    slug: "bg_kepler_camp",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Visual novel background, calm campsite on coral-pink hills of Kepler-186f planet at deep night, two moons in starry sky, glowing tent and small bonfire, painterly anime background art, mobile portrait composition, dreamlike atmosphere, no characters.",
  },
  {
    slug: "bg_black_screen",
    kind: "background",
    aspectRatio: "9:16",
    prompt:
      "Pitch black background with a few faint distant stars, cinematic transition card for a visual novel, ultra minimal, no text, no watermark.",
  },

  // ── UI / 컨셉 (lobby.png 룩) ──
  {
    slug: "ui_cockpit_window",
    kind: "ui",
    aspectRatio: "9:16",
    prompt:
      "Stylized first-person spaceship cockpit window UI frame seen from inside, large rounded oval glass viewport with cyan rim light, console panels at the bottom with glowing buttons, dark indigo metal hull, vast starry space outside the window, mobile portrait composition for a visual novel cockpit screen, painterly digital game art, no text, no watermark.",
  },
  {
    slug: "ui_lobby_console",
    kind: "ui",
    aspectRatio: "16:9",
    prompt:
      "Wide horizontal sci-fi console panel for a mobile game lobby UI, glossy mint-cyan glass surface with rows of softly glowing buttons and small holographic dials, no text labels, isolated on dark transparent background, painterly digital game art, no watermark.",
  },
  {
    slug: "logo_wony",
    kind: "logo",
    aspectRatio: "16:9",
    prompt:
      "Logo concept for a cozy sci-fi visual novel called 'WONY', soft hand-lettered rounded sans-serif title with a small stylized planet replacing the letter O, mint and violet gradient, isolated on transparent background, modern indie game branding, no extra text, no watermark.",
  },
  {
    slug: "concept_logbook_panel",
    kind: "concept",
    aspectRatio: "9:16",
    prompt:
      "Stylized vertical timeline UI element for a 'Voyage Logbook' screen, dark navy background with a glowing cyan vertical line, small rounded panels stacked along it like memories of past adventures, soft shimmering particles, mobile portrait composition, painterly digital game art, no text, no watermark.",
  },
];

// ── helpers ──────────────────────────────────────────────
const PUB_DIR = join(projectRoot, "public", "generated");
const MANIFEST_PATH = join(PUB_DIR, "manifest.json");

interface ManifestEntry {
  slug: string;
  kind: AssetKind;
  url: string;
  prompt: string;
  createdAt: number;
}

async function exists(p: string) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function loadManifest(): Promise<Record<string, ManifestEntry>> {
  if (!(await exists(MANIFEST_PATH))) return {};
  try {
    const raw = await readFile(MANIFEST_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function saveManifest(m: Record<string, ManifestEntry>) {
  await writeFile(MANIFEST_PATH, JSON.stringify(m, null, 2), "utf8");
}

// ── main ────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const only = onlyArg?.split("=")[1];

  // env 로드 이후에 import 해야 process.env.GEMINI_API_KEY 가 채워진 상태로 모듈 초기화.
  // tsx 는 확장자 없이 .ts 해석 가능하므로 Next 의 strict TS 빌드와 충돌하지 않게 .ts 생략.
  const { generateImage } = await import("../src/lib/gemini");

  await mkdir(PUB_DIR, { recursive: true });
  const manifest = await loadManifest();

  const targets = only
    ? SEEDS.filter((s) => s.slug === only)
    : SEEDS;

  if (targets.length === 0) {
    console.error(`No seeds match --only=${only}`);
    process.exit(1);
  }

  let made = 0;
  let skipped = 0;
  for (const seed of targets) {
    const outPath = join(PUB_DIR, `${seed.slug}.png`);
    if (!force && (await exists(outPath))) {
      console.log(`· skip  ${seed.slug} (already exists)`);
      skipped++;
      continue;
    }

    process.stdout.write(`· gen   ${seed.slug} ... `);
    const t0 = Date.now();
    try {
      const img = await generateImage({
        prompt: seed.prompt,
        aspectRatio: seed.aspectRatio,
        imageSize: "1K",
      });
      const buf = Buffer.from(img.base64, "base64");
      const finalPath = join(PUB_DIR, `${seed.slug}.${img.extension}`);
      await writeFile(finalPath, buf);

      manifest[seed.slug] = {
        slug: seed.slug,
        kind: seed.kind,
        url: `/generated/${seed.slug}.${img.extension}`,
        prompt: seed.prompt,
        createdAt: Date.now(),
      };
      await saveManifest(manifest);

      made++;
      console.log(`OK (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.log(`FAIL — ${msg}`);
    }
  }

  console.log(`\nDone. generated=${made}, skipped=${skipped}, total seeds=${targets.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
