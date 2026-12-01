// Menyimpan timeline (waktu tiap kata) untuk video yang sedang dirender,
// supaya at("frasa") bisa dipanggil dari mana saja di dalam komponen.
export type Word = {text: string; key: string; start: number; end: number};
export type Timeline = {
  words: Word[];
  audioSec: number;
  totalSec: number;
  matchRatio: number | null;
  source: string;
};

let current: Timeline | null = null;

export const setTimeline = (tl: Timeline) => {
  current = tl;
};

export const getTimeline = (): Timeline => {
  if (!current) {
    throw new Error(
      "at()/atEnd() dipanggil di luar komponen. Panggil di DALAM komponen React (saat render), bukan di tingkat atas file."
    );
  }
  return current;
};
