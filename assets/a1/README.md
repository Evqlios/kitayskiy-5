# Mandarin audio for A1

`mandarin-v1.mp3` is a sprite of separately decodable mono MP3 clips generated locally for this project. It includes all 30 question texts, all 30 model answers, written feedback examples, and four isolated tone demonstrations. No exam PDF, speaker recordings, or learner audio are contained here. Voices are synthetic, not recordings of a speaker.

Speech was generated with [Hexgrad Kokoro 82M v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) (Apache-2.0, see accompanying LICENSE-Kokoro.txt), Chinese voice `zf_001` (speaker 3 in [sherpa-onnx](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html)). Inference used sherpa-onnx 2.0.3 with the [Kokoro int8 model archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.bz2), SHA-256 `259c9c8bc906d6078e4e0570421885dabb68b539c2f970fcbb890a58eeaf3e9c`, matching its supplied Mandarin and US English lexicons and Chinese normalizer FSTs. The weights and runtime are not redistributed with this site. Synthesis was CPU-local. No speech API is called in production or in tests.

Full phrases use an inference speed of 0.93. The isolated four-tone examples use one synthetic Mandarin “ma” syllable, with educational pitch contours imposed via Praat PSOLA (Parselmouth 0.4.7). The isolated curves are intentionally clearer than tones in connected speech; do not use them as sentence intonation targets. FFmpeg uses mono, 22,050 Hz, 40 kbps MP3. The slow rendition uses `atempo=0.72` to preserve pitch.

The index in `src/data/a1-audio.js` stores `[normal byte offset, normal byte length, slow byte offset, slow byte length]`. If re-generating, build one complete standalone MP3 per rendition and concatenate bytes in index order. Do not replace this versioned path with a different sprite; use a new filename and its corresponding index. The first play loads the sprite; after it is cached, it can play without a connection. The browser can try an installed on-device Mandarin voice if the sprite cannot load; no audio or text is sent for remote synthesis by this player.

## Edition v2 (build 36)

The production player uses `mandarin-v2.mp3`: 101 texts, 202 clips. The previous
file is retained for users with an older cached page. The four calibrated isolated
“ma” examples are retained byte-for-byte. Other clips now use [MyShell MeloTTS
Chinese](https://huggingface.co/myshell-ai/MeloTTS-Chinese), MIT (see
LICENSE-Melo.txt), CPU-only with sherpa-onnx 2.0.3 and its [official model
archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-melo-tts-zh_en.tar.bz2)
(SHA-256 e58351ed7149f290a54534538badd4077cdbe6fddc964b24d0bee870415d1514).
The original question punctuation is kept for synthesis; drill targets add 22
standalone words/short phrases. Normal clips use model speed 0.97 and preserve
the native synthesis pitch. Signal processing: 65 Hz zero-phase high-pass filter,
energy-based trim with head and tail margins, active RMS and peak-level limits
and short fades, 32 kHz mono VBR MP3 (FFmpeg LAME q=5). Slower clips are encoded
separately with atempo=0.76. No external speech service is required.

Browser QA decodes all clips at both speeds, checks the byte index, speech energy,
clipping/DC offset and reproducible isolated-tone references. Automatic tests
do not establish native-speaker naturalness. Tone feedback on recorded practice
targets is acoustic only: it does not recognise words, assess phonemes, or score
the whole exam answer.
