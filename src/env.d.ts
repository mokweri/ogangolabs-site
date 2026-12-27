/// <reference types="@sanity/astro/module" />

interface ImportMetaEnv {
  readonly PUBLIC_SANITY_DATASET?: string;
}

declare namespace App {
  interface Locals {
    /** Boards whose drawing is already defined on the current page. */
    boards?: Set<string>;
  }
}
