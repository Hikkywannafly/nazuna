import { CuuTruyenSource } from "@/provider/CuuTruyen/CuuTruyenSource";
import { HangTruyenSource } from "@/provider/HangTruyen/HangTruyenSource";
import { TruyenQQSource } from "@/provider/TruyenQQ/TruyenQQSource";
import { sourceRegistry } from "@/provider/core";

/**
 * Register all available manga sources
 * Call this once at app initialization
 */
export function registerAllSources(): void {
  // CuuTruyen - highest priority
  sourceRegistry.register(new CuuTruyenSource(), 10, true);

  // HangTruyen
  sourceRegistry.register(new HangTruyenSource(), 9, true);

  // TruyenQQ
  sourceRegistry.register(new TruyenQQSource(), 8, true);
  // Add more sources here as they are implemented:
  // sourceRegistry.register(new NetTruyenSource(), 7, true);
}

// Auto-register on import
let registered = false;
export function ensureSourcesRegistered(): void {
  if (!registered) {
    registerAllSources();
    registered = true;
  }
}
