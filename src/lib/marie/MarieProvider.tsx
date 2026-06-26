"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  playSound,
  preloadSounds,
  resumeAudio,
  unlockAudio,
  type SndName,
} from "@/lib/marie/sounds";
import { MarieBubble } from "@/components/MarieBubble";

interface MarieValue {
  /** Affiche un message de Marie (bulle + voix qui babille). */
  say: (message: string) => void;
  /** Joue un petit son d'interface. */
  playUi: (name: Exclude<SndName, "talk">) => void;
}

const Ctx = createContext<MarieValue | null>(null);

const TYPE_SPEED = 48; // ms par caractère

export function MarieProvider({ children }: { children: React.ReactNode }) {
  const [text, setText] = useState("");
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);

  const fullRef = useRef("");
  const typerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clipRef = useRef<AudioBufferSourceNode | null>(null);
  const reduceRef = useRef(false);

  // Déverrouille l'audio au premier geste + précharge + reprise au retour.
  useEffect(() => {
    reduceRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    preloadSounds();
    const onGesture = () => unlockAudio();
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture);
    const onVis = () => {
      if (!document.hidden) resumeAudio();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", resumeAudio);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", resumeAudio);
    };
  }, []);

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

  const clearTimers = useCallback(() => {
    if (typerRef.current) clearInterval(typerRef.current);
    if (hideRef.current) clearTimeout(hideRef.current);
    typerRef.current = null;
    hideRef.current = null;
  }, []);

  const hide = useCallback(() => {
    setVisible(false);
    clearTimers();
    stopClip();
  }, [clearTimers, stopClip]);

  const say = useCallback(
    (message: string) => {
      if (!message) return;
      clearTimers();
      stopClip();
      fullRef.current = message;
      setText("");
      setDone(false);
      setVisible(true);

      // Accessibilité : pas d'animation → texte d'un coup.
      if (reduceRef.current) {
        setText(message);
        setDone(true);
        hideRef.current = setTimeout(hide, 3500);
        return;
      }

      clipRef.current = playSound("talk", true); // voix pendant la frappe
      const chars = [...message];
      let i = 0;
      typerRef.current = setInterval(() => {
        i += 1;
        setText(chars.slice(0, i).join(""));
        if (i >= chars.length) {
          if (typerRef.current) clearInterval(typerRef.current);
          typerRef.current = null;
          stopClip();
          setDone(true);
          hideRef.current = setTimeout(hide, 4500);
        }
      }, TYPE_SPEED);
    },
    [clearTimers, hide, stopClip],
  );

  const playUi = useCallback((name: Exclude<SndName, "talk">) => {
    playSound(name);
  }, []);

  // Tap sur la bulle : 1er tap = tout afficher, 2e = fermer.
  const onTap = useCallback(() => {
    if (!done) {
      clearTimers();
      stopClip();
      setText(fullRef.current);
      setDone(true);
      hideRef.current = setTimeout(hide, 3500);
    } else {
      hide();
    }
  }, [done, clearTimers, stopClip, hide]);

  const value = useMemo<MarieValue>(() => ({ say, playUi }), [say, playUi]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <MarieBubble text={text} show={visible} done={done} onClick={onTap} />
    </Ctx.Provider>
  );
}

export function useMarie(): MarieValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMarie doit être utilisé dans <MarieProvider>");
  return v;
}
