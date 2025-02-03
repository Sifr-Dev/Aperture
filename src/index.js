// Aperture prototype entry point (the editorial catalogue).
const arg = process.argv[2];
if (arg === "--version") {
  console.log("Aperture 0.1.0-proto");
} else {
  console.log("Aperture: prototype ready");
}
