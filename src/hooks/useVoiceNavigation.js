import { useState, useEffect, useRef } from 'react';

export function useVoiceNavigation() {
  const [enabled, setEnabled] = useState(() => {
    const saved = localStorage.getItem('ph_voice_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [voiceGender, setVoiceGender] = useState(() => {
    return localStorage.getItem('ph_voice_gender') || 'female';
  });

  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const lastSpokenRef = useRef('');

  // Load browser Speech Synthesis Voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);

      if (available.length > 0) {
        // Pick best matching voice based on gender preference
        const targetGender = voiceGender.toLowerCase();
        let match = available.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes(targetGender));
        if (!match) match = available.find(v => v.lang.startsWith('en')) || available[0];
        setSelectedVoice(match);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, [voiceGender]);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('ph_voice_enabled', JSON.stringify(enabled));
    localStorage.setItem('ph_voice_gender', voiceGender);
  }, [enabled, voiceGender]);

  const speak = (text) => {
    if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!text || text === lastSpokenRef.current) return; // Prevent duplicates

    window.speechSynthesis.cancel(); // Stop current queue

    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate;
    utterance.volume = volume;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    lastSpokenRef.current = text;
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  };

  const resume = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  };

  const stop = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  const replay = () => {
    if (lastSpokenRef.current) {
      const prev = lastSpokenRef.current;
      lastSpokenRef.current = '';
      speak(prev);
    }
  };

  return {
    enabled,
    setEnabled,
    voiceGender,
    setVoiceGender,
    voices,
    selectedVoice,
    setSelectedVoice,
    speaking,
    rate,
    setRate,
    volume,
    setVolume,
    speak,
    pause,
    resume,
    stop,
    replay,
    label: 'Smart Voice Navigation — Demo'
  };
}
