declare const __APP_VERSION__: string;

/** Single source of truth: derived from package.json at build time (see vite.config.ts). */
export const APP_VERSION: string = __APP_VERSION__;
