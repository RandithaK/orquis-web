// One place for names, links and facts used across the site.
// Facts come from the Orqis V2 (v2.0.0) Rust + GPUI repository (README.md, docs/features.md, docs/releasing.md).

export const site = {
  name: 'Orqis',
  domain: 'orquis.org',
  url: 'https://orquis.org',
  version: '2.0.0',
  tagline: 'Open-source local AI workspace for Windows, Linux & macOS',
  description:
    'Orqis Studio V2 is a free, open-source native Rust & GPUI AI workspace for Windows, Linux, and macOS: chat with local models, hand tasks to a team of agents, talk to a voice assistant, and generate images on your own hardware.',
  origin: 'Founded in Sri Lanka, open to the whole world.',
};

const founderHandle = 'AdeepaK2';
const owner = 'RandithaK';

// The founder, credited in page metadata and structured data (not shown as page text),
// so search engines and link previews associate orquis.org with this GitHub profile.
export const founder = {
  handle: founderHandle,
  github: `https://github.com/${founderHandle}`,
  country: 'Sri Lanka',
};

export const repo = {
  owner,
  name: 'orqis',
  slug: `${owner}/orqis`,
  url: `https://github.com/${owner}/orqis`,
  api: `https://api.github.com/repos/${owner}/orqis`,
};

// The website's own repository. Leave it empty to hide the website repository card and "Edit this site" link.
export const websiteRepo = `${owner}/orquis-web`;

export const links = {
  repo: repo.url,
  releases: `${repo.url}/releases`,
  latestRelease: `${repo.url}/releases/tag/v2.0.0`,
  issues: `${repo.url}/issues`,
  newIssue: `${repo.url}/issues/new/choose`,
  pulls: `${repo.url}/pulls`,
  contributing: `${repo.url}/blob/dev/CONTRIBUTING.md`,
  security: `${repo.url}/blob/dev/SECURITY.md`,
  license: `${repo.url}/blob/dev/LICENSE`,
  features: `${repo.url}/blob/dev/docs/features.md`,
  architecture: `${repo.url}/blob/dev/docs/architecture.md`,
  assistant: `${repo.url}/blob/dev/docs/assistant.md`,
  packaging: `${repo.url}/blob/dev/docs/packaging.md`,
  releasing: `${repo.url}/blob/dev/docs/releasing.md`,
  ollama: 'https://ollama.com/download',
};

export type PlatformId = 'windows' | 'linux' | 'macos';
export type ArchId = 'x64' | 'arm64';

export const platformMeta: Record<PlatformId, { label: string; subtitle: string; note: string }> = {
  windows: {
    label: 'Windows',
    subtitle: 'x64 & ARM64 · NSIS .exe, WiX .msi, portable .zip',
    note: 'Builds are unsigned. If SmartScreen prompts, choose More info → Run anyway after checking SHA256SUMS.txt.',
  },
  linux: {
    label: 'Linux',
    subtitle: 'x64 & ARM64 · .deb, .rpm, .AppImage, .tar.gz',
    note: 'Requires a working Vulkan driver and X11 or Wayland. For AppImage, run chmod +x before launching.',
  },
  macos: {
    label: 'macOS',
    subtitle: 'Apple Silicon (ARM64) · macOS 14+ · .dmg, .tar.gz',
    note: 'Unsigned Apple Silicon build. Drag Orqis Studio.app to /Applications, then run xattr -cr "/Applications/Orqis Studio.app" once.',
  },
};

export const requirements = [
  { label: 'Systems', value: 'Windows (x64/ARM64), Linux (x64/ARM64), macOS 14+ (Apple Silicon)' },
  { label: 'Runtime', value: 'Ollama (external), or optional llama-server' },
  { label: 'Bundled', value: 'Voice (sherpa-onnx) & image (ONNX Runtime) engines included' },
  { label: 'Graphics', value: 'DirectML (Win), CoreML (macOS), Vulkan/CUDA/CPU (Linux)' },
  { label: 'Disk', value: 'Several GB for models, downloaded on demand inside the app' },
];

export const nav = [
  { href: '/#features', label: 'Features' },
  { href: '/guide', label: 'Guide' },
  { href: '/#open-source', label: 'Open source' },
  { href: '/#faq', label: 'FAQ' },
];
