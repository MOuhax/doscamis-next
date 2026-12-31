import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// The free preview needs no R2, KV, Images or Durable Object bindings.
// Persistent ISR and on-demand invalidation require a cache before launch.
export default defineCloudflareConfig();
