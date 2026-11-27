// Entry for make.fun — news-image-20261127, "Ember Meridian".
//
// The whole entry is a single picture, entry.png: a newspaper front page
// for Friday 27 November 2026. The lead story is Hong Kong marking one
// year since the Wang Fuk Court fire that killed 168 people, with the
// housing chief resigning after the inquiry; the page also carries the
// two oil tankers hit by mines off Oman, the Russian military plane
// crash in Siberia, the Bangkok refinery blast, and the Thanksgiving
// storm that cut power to 800,000 Americans.
//
// What this file does is deliberately small: it carries that picture
// from the repository into the folder the grader points at, and proves
// the copy arrived intact by comparing fingerprints before and after.
// It reads no clock, reaches no network, and draws nothing at run time,
// so the two grading runs land on identical bytes.
//
// Run by hand with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function fingerprint(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

// The picture travels with this file, wherever the repo is checked out.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// The grader names the destination; outside it, /output is the default.
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

let picture;
try {
  picture = readFileSync(source);
} catch {
  console.error(`Cannot find the front page image at ${source}`);
  process.exit(1);
}

// The file must really be a PNG: its first eight bytes are a fixed
// signature. Refuse to hand the grader anything else.
const pngMark = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (picture.length < pngMark.length || !picture.subarray(0, 8).equals(pngMark)) {
  console.error(`${source} is not a PNG file`);
  process.exit(1);
}
const before = fingerprint(picture);

mkdirSync(destination, { recursive: true });
const target = join(destination, "entry.png");
writeFileSync(target, picture);

// Read the delivered copy back and fingerprint it the same way. If the
// two fingerprints differ, the copy is damaged, so say so and fail.
const delivered = readFileSync(target);
const after = fingerprint(delivered);
if (before !== after) {
  console.error(`Delivered copy ${target} does not match ${source}`);
  process.exit(1);
}

console.log(`Wrote entry.png (${picture.length} bytes, sha256 ${after}) to ${target}`);
