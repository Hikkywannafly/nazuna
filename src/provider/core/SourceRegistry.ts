import type { IMangaSource, SourceConfig } from "./types";

/**
 * Central registry for all manga sources
 * Manages source registration, lookup, and cross-source operations
 */
class SourceRegistry {
  private sources: Map<string, SourceConfig> = new Map();

  /**
   * Register a new manga source
   */
  register(source: IMangaSource, priority = 50, isActive = true): void {
    this.sources.set(source.id, { source, priority, isActive });
    console.log(
      `[SourceRegistry] Registered source: ${source.id} (${source.name})`,
    );
  }

  /**
   * Get a source by ID
   */
  get(id: string): IMangaSource | undefined {
    return this.sources.get(id)?.source;
  }

  /**
   * Get source config by ID
   */
  getConfig(id: string): SourceConfig | undefined {
    return this.sources.get(id);
  }

  /**
   * Get all registered sources
   */
  getAll(): IMangaSource[] {
    return Array.from(this.sources.values()).map((config) => config.source);
  }

  /**
   * Get all active sources sorted by priority
   */
  getActive(): IMangaSource[] {
    return Array.from(this.sources.values())
      .filter((config) => config.isActive)
      .sort((a, b) => b.priority - a.priority)
      .map((config) => config.source);
  }

  /**
   * Get all source IDs
   */
  getSourceIds(): string[] {
    return Array.from(this.sources.keys());
  }

  /**
   * Check if a source is registered
   */
  has(id: string): boolean {
    return this.sources.has(id);
  }

  /**
   * Set source active status
   */
  setActive(id: string, isActive: boolean): void {
    const config = this.sources.get(id);
    if (config) {
      config.isActive = isActive;
    }
  }

  /**
   * Get source info for display
   */
  getSourceInfo(): Array<{
    id: string;
    name: string;
    baseUrl: string;
    language: string;
    priority: number;
    isActive: boolean;
  }> {
    return Array.from(this.sources.entries()).map(([id, config]) => ({
      id,
      name: config.source.name,
      baseUrl: config.source.baseUrl,
      language: config.source.language,
      priority: config.priority,
      isActive: config.isActive,
    }));
  }
}

// Singleton instance
export const sourceRegistry = new SourceRegistry();

// Re-export types
export type { IMangaSource, MangaMapping, SourceConfig } from "./types";
