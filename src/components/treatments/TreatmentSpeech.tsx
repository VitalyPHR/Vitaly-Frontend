import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Volume2, Square } from 'lucide-react';

function localPortugueseVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  return voices.find((voice) => voice.localService && /^pt[-_]BR$/i.test(voice.lang))
    ?? voices.find((voice) => voice.localService && /^pt(?:[-_]|$)/i.test(voice.lang));
}

function subscribeToVoices(onChange: () => void) {
  const speech = window.speechSynthesis;
  speech?.addEventListener('voiceschanged', onChange);
  return () => speech?.removeEventListener('voiceschanged', onChange);
}

function hasLocalVoice() {
  return Boolean(localPortugueseVoice());
}

export function TreatmentSpeech({ name, instructions }: { name: string; instructions: string }) {
  const available = useSyncExternalStore(subscribeToVoices, hasLocalVoice, () => false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => {
    if (!utterance.current) return;
    utterance.current.onend = null;
    utterance.current.onerror = null;
    window.speechSynthesis.cancel();
    utterance.current = null;
  }, []);

  if (!available && !playing) return null;

  function toggle() {
    const speech = window.speechSynthesis;
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      utterance.current = null;
      speech.cancel();
      setPlaying(false);
      return;
    }
    const voice = localPortugueseVoice();
    if (!voice) return;
    const text = [name, instructions].filter(Boolean).join('. ');
    const message = new SpeechSynthesisUtterance(text);
    message.voice = voice;
    message.lang = voice.lang;
    message.onend = () => {
      utterance.current = null;
      setPlaying(false);
    };
    message.onerror = () => {
      utterance.current = null;
      setPlaying(false);
      setFailed(true);
    };
    utterance.current = message;
    setFailed(false);
    setPlaying(true);
    speech.speak(message);
  }

  return (
    <div className="mt-2">
      <button type="button" onClick={toggle}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle px-3 text-sm font-semibold hover:bg-vitaly-light"
      >
        {playing ? <Square className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
        {playing ? 'Parar leitura' : 'Ouvir medicamento e posologia'}
      </button>
      {failed && <p className="mt-1 text-sm text-text-muted" role="status">Não foi possível reproduzir a leitura.</p>}
    </div>
  );
}
