import type { Locale } from "@metra/engineering-core";

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly isFinal: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: SpeechRecognitionResultLike | undefined;
  };
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isWebSpeechSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isMediaRecorderSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

export const MIN_VOICE_DURATION_SEC = 0.35;

const TARGET_WAV_SAMPLE_RATE = 16000;

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function encodeMonoPcm16Wav(samples: Float32Array, sampleRate: number): Blob {
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // Linear PCM format
  view.setUint16(22, 1, true); // Mono channel
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeAscii(view, 36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const raw = samples[i] ?? 0;
    const clamped = Math.max(-1, Math.min(1, raw));
    const pcm = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
    view.setInt16(offset, Math.max(-32768, Math.min(32767, pcm)), true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function downmixAndLinearResample(buffer: AudioBuffer, targetRate: number): Float32Array {
  const srcLen = buffer.length;
  const channels = buffer.numberOfChannels;
  if (srcLen === 0 || channels === 0) {
    return new Float32Array(0);
  }

  const mono = new Float32Array(srcLen);
  for (let ch = 0; ch < channels; ch++) {
    const channelData = buffer.getChannelData(ch);
    for (let i = 0; i < srcLen; i++) {
      mono[i] = (mono[i] ?? 0) + (channelData[i] ?? 0) / channels;
    }
  }

  if (buffer.sampleRate === targetRate) {
    return mono;
  }

  const ratio = buffer.sampleRate / targetRate;
  const dstLen = Math.max(0, Math.ceil(buffer.duration * targetRate));
  const out = new Float32Array(dstLen);
  for (let i = 0; i < dstLen; i++) {
    const srcIdx = i * ratio;
    const lo = Math.floor(srcIdx);
    const hi = Math.min(srcLen - 1, lo + 1);
    const frac = srcIdx - lo;
    const s0 = mono[Math.min(srcLen - 1, lo)] ?? 0;
    const s1 = mono[hi] ?? s0;
    out[i] = s0 + (s1 - s0) * frac;
  }
  return out;
}

export async function convertAudioBlobToWav16k(blob: Blob): Promise<{
  readonly blob: Blob;
  readonly durationSec: number;
}> {
  const arrayBuffer = await blob.arrayBuffer();
  if (arrayBuffer.byteLength === 0) {
    return {
      blob: encodeMonoPcm16Wav(new Float32Array(0), TARGET_WAV_SAMPLE_RATE),
      durationSec: 0,
    };
  }

  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const AudioCtxCtor = win.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtxCtor) {
    throw new Error("AudioContext is unavailable in this browser.");
  }

  const ctx = new AudioCtxCtor();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const durationSec = decoded.duration;
    const targetLength = Math.max(0, Math.ceil(durationSec * TARGET_WAV_SAMPLE_RATE));
    if (targetLength === 0) {
      return {
        blob: encodeMonoPcm16Wav(new Float32Array(0), TARGET_WAV_SAMPLE_RATE),
        durationSec: 0,
      };
    }

    let mono16k: Float32Array;
    if (typeof OfflineAudioContext !== "undefined") {
      try {
        const offline = new OfflineAudioContext(1, targetLength, TARGET_WAV_SAMPLE_RATE);
        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.connect(offline.destination);
        source.start(0);
        const rendered = await offline.startRendering();
        mono16k = rendered.getChannelData(0);
      } catch {
        mono16k = downmixAndLinearResample(decoded, TARGET_WAV_SAMPLE_RATE);
      }
    } else {
      mono16k = downmixAndLinearResample(decoded, TARGET_WAV_SAMPLE_RATE);
    }

    return {
      blob: encodeMonoPcm16Wav(mono16k, TARGET_WAV_SAMPLE_RATE),
      durationSec,
    };
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

export interface ActiveVoiceRecorder {
  stopAndGetBlob(): Promise<{ readonly blob: Blob; readonly filename: string }>;
  cancel(): void;
}

export async function startAudioRecorder(): Promise<ActiveVoiceRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const stopTracks = () => {
    for (const track of stream.getTracks()) {
      track.stop();
    }
  };

  let preferredMime = "";
  let recorder: MediaRecorder;
  const chunks: Blob[] = [];
  try {
    preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
    recorder = preferredMime
      ? new MediaRecorder(stream, { mimeType: preferredMime })
      : new MediaRecorder(stream);

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.start();
  } catch (err) {
    stopTracks();
    throw err;
  }

  return {
    stopAndGetBlob: () =>
      new Promise((resolve, reject) => {
        if (recorder.state === "inactive") {
          stopTracks();
          const mime = preferredMime || "audio/webm";
          resolve({ blob: new Blob(chunks, { type: mime }), filename: "dictation.webm" });
          return;
        }
        recorder.onstop = () => {
          stopTracks();
          const mime = recorder.mimeType || preferredMime || "audio/webm";
          const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
          resolve({ blob: new Blob(chunks, { type: mime }), filename: `dictation.${ext}` });
        };
        recorder.onerror = () => {
          stopTracks();
          reject(new Error("Audio recording failed."));
        };
        recorder.stop();
      }),
    cancel: () => {
      try {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      } catch {
        // Ignore stop errors during cleanup
      }
      stopTracks();
    },
  };
}

export interface SpeechSessionHandle {
  stop(): void;
}

export function startBrowserSpeechRecognition(
  locale: Locale,
  callbacks: {
    readonly onTranscript: (text: string, isFinal: boolean) => void;
    readonly onError: (errorCode: string) => void;
    readonly onEnd: () => void;
  },
): SpeechSessionHandle | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = locale === "fa" ? "fa-IR" : "en-US";
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let combined = "";
    let isFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (!result) continue;
      const alt = result[0];
      if (alt?.transcript) combined += alt.transcript;
      if (result.isFinal) isFinal = true;
    }
    const clean = combined.trim();
    if (clean) {
      callbacks.onTranscript(clean, isFinal);
    }
  };

  recognition.onerror = (event) => {
    callbacks.onError(event.error || "speech-error");
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  recognition.start();

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore already-stopped session
      }
    },
  };
}
