import type { Key } from "./engine";

// A shared colour per criterion keeps cards and comparison bars consistent.
export const colors: Record<Key, string> = {
  prices: "#1f6858",
  jobs: "#b1c674",
  housing: "#e4ac72",
  climate: "#97b8cf",
};

// Simplified geographic outlines prepared by scripts/prepare_data.py.
export type MapFeature = { name: string; rings: number[][][] };
