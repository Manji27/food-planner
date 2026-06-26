"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/marie/sounds";

const TYPE_SPEED = 48; // ms par caractère

/**
 * Tape un message caractère par caractère (effet machine à écrire) en jouant
 * la « voix » de Marie en boucle pendant la frappe. Re-démarre quand `message`
 * change. Renvoie le texte affiché, l'état `done`, et `skip()` (tout afficher).
 */
export function useSpeech(message: string): {
  text: string;
  done: boolean;
  skip: () => void;
} {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clipRef = useRef<AudioBufferSourceNode | null>(null);

  const stopClip = useCallback(() => {
    try {
      if (clipRef.current) {
        clipRef.current.loop = false;
        clipRef.current.stop();
      }
    } catch {
      /* ignore */
    }
    clipRef.current = null;
  }, []);

  const skip = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    stopClip();
    setText(message);
    setDone(true);
  }, [message, stopClip]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    stopClip();
    setText("");
    setDone(false);

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setText(message);
      setDone(true);
      return;
    }

    const chars = [...message];
    clipRef.current = playSound("talk", true);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setText(chars.slice(0, i).join(""));
      if (i >= chars.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        stopClip();
        setDone(true);
      }
    }, TYPE_SPEED);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopClip();
    };
  }, [message, stopClip]);

  return { text, done, skip };
}
