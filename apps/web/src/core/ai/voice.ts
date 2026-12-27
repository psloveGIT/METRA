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
