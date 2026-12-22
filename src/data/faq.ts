// FAQ shown on the home page and emitted as FAQPage structured data for search engines.
// Answers are plain text so they can be reused in JSON-LD.
export const faq = [
  {
    q: 'Is Orqis free?',
    a: 'Yes. Orqis is free and open source under the Apache-2.0 license. Models you download have their own licenses, so check them before you redistribute anything.',
  },
  {
    q: 'Do my conversations leave my computer?',
    a: 'Conversations, projects, and settings are stored locally in SQLite, and the embedded engine only listens on your own machine (127.0.0.1). Downloading models and tools that use the internet make external requests when you ask them to.',
  },
  {
    q: 'What do I need to run it?',
    a: 'Windows (x64 or ARM64), Linux (x64 or ARM64 with Vulkan + X11/Wayland), or an Apple Silicon Mac running macOS 14 or newer, plus Ollama (or an optional llama-server binary) for local LLMs. Voice (sherpa-onnx) and image generation (ONNX Runtime) libraries are bundled inside the installer—no Python install is needed.',
  },
  {
    q: 'Does it work on macOS and Linux?',
    a: 'Yes. Starting with V2.0.0, Orqis Studio is rebuilt in native Rust and GPUI with packages for Windows x64 and ARM64 (.exe, .msi, .zip), Linux x64 and ARM64 (.deb, .rpm, .AppImage, .tar.gz), and macOS Apple Silicon (.dmg, .tar.gz). Note that Linux Wayland compositors restrict global desktop automation, so X11/AT-SPI2 is used where supported.',
  },
  {
    q: 'Are the installers code-signed?',
    a: 'Not yet. All V2.0.0 packages are unsigned builds verified by CI smoke tests and published with per-file .sha256 checksums and SHA256SUMS.txt. On macOS, drag Orqis Studio.app to /Applications and run xattr -cr "/Applications/Orqis Studio.app" once; on Windows, choose More info → Run anyway if SmartScreen warns.',
  },
  {
    q: 'Is it safe to let agents run code?',
    a: 'You decide what agents can touch. Connect only the folders they should use, keep tools on Ask to review changes first, and restore edited files from snapshots if needed. The optional Python tool uses an on-demand venv (via uv or python3) with time and output limits, but it is not a security sandbox—it runs with your OS user account permissions.',
  },
  {
    q: 'How is Orqis different from OpenAI Skydive?',
    a: 'Skydive, announced in December 2026, lets ChatGPT operate a Mac by streaming the screen to OpenAI’s models under a paid plan. Orqis is free, open source, and runs across Windows, Linux, and macOS using open models on your own hardware: speech, vision, and planning stay local, and audio/screenshots are not saved. Actions that send, save, delete, or install wait for your approval.',
  },
  {
    q: 'How can I help?',
    a: 'Try V2.0.0 on Windows, Linux, or macOS, report bugs, suggest features, improve the docs, or send a pull request. Automated Rust, GPUI, and browser-extension tests run without downloaded models or a GPU.',
  },
];
