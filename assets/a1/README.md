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

## Edition v3 (build 37)

The exam has separately loaded packs for the two Chinese Qwen3-TTS preset
voices: Serena and Uncle_Fu. Presets are synthetic, not recordings of human
examiners. Model: [Qwen3-TTS 12Hz 0.6B CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice)
(Apache-2.0), GGUF Q8_0, CPU inference via speech.cpp 0.12.0, local-only during
preparation. Each clip retains its input question punctuation. Production does
not use the computer's installed system voice as a fallback, since it can silently
play a different speaker and quality. The controlled single-syllable tone
charts still use the existing calibrated examples. Normal / slow packs use
a 47 Hz–10.2 kHz band pass, silence trim with margins, short fades, peak/RMS
bounds and pitch-preserving atempo 0.76. Users download only the selected
pack when they play a sample.

Whole-answer checking uses a separate [Sherpa ONNX streaming CTC Mandarin model](https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01)
(Apache-2.0) through a Web Worker. Runtime WASM and model weights are pinned and
integrity-checked (~40 MiB initial download), core runtime JS/lexicon are served
with the site. Permitted cache use stores only these static assets. The Worker
never creates a request containing microphone data, transcription or learner state.
The browser adaptation keeps the virtual in-memory filesystem and reduces the
initial WASM heap from 512 to 128 MiB; it may still grow. Transcript matching is
conservative; different plausible answers and recognition uncertainty are not
graded wrong. Isolated-tone and transcript practice are separate.

## Edition v4 (build 38)

The current default pair is unchanged Serena (`mandarin-v3-female.mp3`) and
Dylan (`mandarin-v4-male.mp3`, younger Beijing preset), not pitch-shifted
Uncle_Fu. The legacy v3 male file remains available for old pages. Beta's
service worker starts fetching both current packs on site entry and reuses
them across visits. The oral session starts playback when opening each
question and offers a manual replay if autoplay is blocked. The written
prompt stays collapsed until the learner chooses to reveal it.

On recording completion the same local recognizer feeds the question-level
Russian rubric in `src/js/120-a1-feedback.js`. Results describe how the
recognized answer fits the question, not acoustic tone or phoneme accuracy.
The unrelated word drills are not rendered inside the oral exam.

## Edition v5 (build 40)

Current presets are still Serena and Dylan. This edition retakes question
recordings that did not agree with the printed prompt after decoding the
served MP3 files at ordinary and slow speeds. The remaining audio is copied
from v3 female / v4 male. Both v5 files use new immutable paths; earlier
pack paths remain available to already-cached pages.

`dev/tests/a1-prompt-audio-audit.json` binds the offline Mandarin ASR transcript
and the SHA-256 digest of each of the 120 question renditions to its exact
question and voice. `t_a1_prompt_parity.js` checks text and byte selection,
while the browser test checks the question voiced when the listener switches
the speaker. Similar-sounding characters in ASR output do not establish a
difference in spoken wording or validate tone accuracy.

## Build 41

Serena v5 is unchanged. Dylan v6 replaces both takes of question 03; the
remaining audio is byte-for-byte identical to Dylan v5. The decoded Q03
files were cross-checked offline by Whisper Small (multilingual) and
Sherpa Mandarin; both returned the printed question for both voices at
both speeds after script/punctuation normalization. This checks wording,
not a native listener's evaluation of tones.

A transcript with no credible match to the question's answer or a specific
recognized correction is no longer shown as if it were heard; the learner
can retry or continue without a mark. The Mandarin-only model does not
reliably identify which language the learner is speaking.

## Edition v7 — matching the main course voices

The exam had been using Qwen3 Serena and Dylan, not the voices of the rest of
the course. The course's voice manifest and generator are documented in
`dev/HANDOFF.md` and `dev/tools/voice_gen.py`. V7 uses those same two Mandarin
Edge Neural voices and course speed settings: female zh-CN-XiaoxiaoNeural
(course packs fn/fs), male zh-CN-YunyangNeural (yn/ys); +0% normal and -40% slow.
The provider generated each full source phrase as one 24 kHz mono MP3 clip.
No concatenation of syllables, resampling, pitch shifting or re-encoding was
used. Both voices have recordings of the same exact prompt, with the question
mark included as it is printed in the 30-question manifest. All example and
feedback audio was also regenerated. The four separate isolated syllables
妈 麻 马 骂 in the optional pitch drill, which the exam flow does not play,
retain the previous calibrated contours byte-for-byte.

For regeneration, construct the text list from the ordered keys in
`src/data/a1-audio.js`. Take exact question text from
`src/data/a1-cards.js`, and use period punctuation for other phrases; leave the
four isolated pitch references untouched. Run `edge_tts.Communicate` with the
selected voice, rate and WordBoundary events, storing the complete returned
MP3 stream. Concatenate normal and slow variants in indexed order; every
index entry stores exactly the two independent MP3 byte ranges. Use new
immutable filenames for new bytes, update the two paths, then regenerate and
verify the question audio audit before the build. Neither browser playback nor
the tests call Edge TTS.

`dev/tests/a1-prompt-audio-audit.json` binds the independent offline transcript
and SHA-256 of each of the 120 question MP3 slices to its source question.
Tests decode all 404 indexed slices, including the separate tone reference
clips, and verify native browser playback of the selected pack. Recognizers
can disagree about homophones/segmentation; local Sherpa plus Whisper Small
are an evidence check for wording, not a human listening test or tone score.
For male slow question 23, 盒 was written as the same-sounding hé
(和 by Sherpa, 何 by Whisper Small, 合 by Whisper Base); the binding test
allows only this narrow orthographic equivalent for that clip.
## v8 — speed from one source recording per clip

Female Xiaoxiao and male Yunyang remain the same native Mandarin voices as
the main course and v7. Each v8 pack contains 101 byte-for-byte v7 normal
clips (including the four calibrated tone references per voice), indexed by
[offset, byte length]. The 202 independently generated Edge -40% variants
are no longer used by A1. Slower/faster playback should use the same
recording, preserve pitch and leave the original speed option available.
Old immutable v7 files can remain available to older cached builds.

An offline FFmpeg analysis found no clipped samples (normal voiced content
peaks below 0.82 of full scale) and no general increase in high-frequency
energy in the old slow clips. The median at question/phrase boundaries
outside the active vocal span was roughly 5.4 dB louder at the old slow
setting for each voice. For question 04 normal versus old slow:
Xiaoxiao −79.51→−72.20 dBFS; Yunyang −74.56→−67.30 dBFS. This objective
comparison is consistent with a more audible boundary artifact but is not
a perception test, and it does not diagnose a particular listener's
device or every rough sound during an utterance. No blanket EQ, denoising
or recompression was applied: near-silent boundaries and little rumble on
the normal source give no evidence for aggressive processing, and some
of its high-frequency energy is useful Mandarin sibilance. Pitch and tones
must be verified on real hardware before making claims about perceived
quality. Two v8 packs total 2,372,002 bytes, versus 5,851,682 v7 bytes.
