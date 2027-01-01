"use client";

import { Pause, Play } from "lucide-react";
import { useSyncExternalStore } from "react";
import { isPaused, onPauseChange, setPaused } from "./pause";

export default function PauseButton() {
  const paused = useSyncExternalStore(onPauseChange, isPaused, () => false);
  const Icon = paused ? Play : Pause;
  return (
    <button type="button" onClick={() => setPaused(!paused)} className="focus-ring inline-flex items-center gap-2 min-h-11 text-sm text-navy-200 hover:text-white">
      <Icon aria-hidden="true" size={16} />{paused ? "Play animations" : "Pause animations"}
    </button>
  );
}
