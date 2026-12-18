import React from "react";
import { Speaker, Tv, Layers } from "lucide-react";
import { api } from "@/lib/api";
import { useListen } from "@/context/ListenContext";

const MODES = [
  { id: "system", label: "Speakers", Icon: Speaker },
  { id: "tv", label: "TV speakers", Icon: Tv },
  { id: "both", label: "Both", Icon: Layers },
];
const MSG = { system: "TV sound on the room speakers", tv: "TV sound on the TV's own speakers", both: "TV sound on both" };

// Where the TV's sound comes out. "TV speakers" stays until changed here.
export const TvSoundPicker = ({ room, data }) => {
  const { run, busy } = useListen();
  if (!room.tv_id || !(data.arc_tvs || []).includes(room.tv_id)) return null;
  const mode = (data.tv_sound || {})[room.tv_id] || "system";
  return (
    <div className="glass rounded-2xl p-4" data-testid={`tv-sound-${room.id}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--c4-muted)" }}>TV sound</p>
      <div className="grid grid-cols-3 gap-2">
        {MODES.map(({ id, label, Icon }) => {
          const on = mode === id;
          return (
            <button key={id} data-testid={`tv-sound-${room.id}-${id}`} disabled={busy || on}
              onClick={() => run(api.tvSound(room.id, id), MSG[id])}
              className="rounded-xl py-3 px-2 flex flex-col items-center gap-1.5 text-xs font-semibold active:scale-[0.97] transition-transform disabled:cursor-default"
              style={{ background: on ? "var(--c4-primary)" : "var(--c4-card)", color: on ? "#fff" : "var(--c4-text)", border: `1px solid ${on ? "var(--c4-primary)" : "var(--c4-border)"}`, opacity: busy && !on ? 0.5 : 1 }}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          );
        })}
      </div>
      {mode === "tv" && (
        <p className="text-xs mt-3" style={{ color: "var(--c4-muted)" }} data-testid={`tv-sound-${room.id}-hint`}>
          The TV plays through its own speakers and this room's ceiling speakers are off. Choose Speakers or Both to change it back.
        </p>
      )}
    </div>
  );
};
