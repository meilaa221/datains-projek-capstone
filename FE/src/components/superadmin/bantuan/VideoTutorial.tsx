"use client";

import { useMemo } from "react";
import { susunVideo } from "@/lib/bantuan/video";
import { TutorialModal } from "./TutorialModal";

/** Video tutorial satu menu. Dimuat terpisah agar data adegan baru diunduh saat video diputar. */
export default function VideoTutorial({ kunci, judul, mulaiDari, onTutup }: { kunci: string; judul: string; mulaiDari: number; onTutup: () => void }) {
  const langkah = useMemo(() => susunVideo(kunci), [kunci]);
  return <TutorialModal open onClose={onTutup} judul={`Tutorial ${judul}`} langkah={langkah} mulaiDari={mulaiDari} />;
}
