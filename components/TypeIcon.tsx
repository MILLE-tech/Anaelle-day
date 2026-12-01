import { Camera, Heart, Mic, Music, Ticket } from "lucide-react";
import type { BoxType } from "@/lib/types";

export function TypeIcon({ type, size = 20, className }: { type: BoxType; size?: number; className?: string }) {
  const p = { size, className };
  switch (type) {
    case "PHOTO":
      return <Camera {...p} />;
    case "VOICE":
      return <Mic {...p} />;
    case "SCRATCH":
      return <Ticket {...p} />;
    case "MUSIC":
      return <Music {...p} />;
    default:
      return <Heart {...p} />;
  }
}
