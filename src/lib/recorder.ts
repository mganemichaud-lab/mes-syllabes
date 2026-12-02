// Microphone recording for the "Dire" exercise. Recordings stay in memory only.
let stream: MediaStream | undefined;

export async function startRecording() {
  stream ??= await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
  });
  recorder.start();
  return {
    stop() {
      if (recorder.state !== 'inactive') recorder.stop();
      return done;
    },
  };
}

/** Turns the microphone off (and its indicator) when leaving the exercise. */
export function releaseMicrophone() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = undefined;
}

export function playBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  return new Promise<void>((resolve) => {
    audio.onended = audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.play().catch(() => resolve());
  });
}
