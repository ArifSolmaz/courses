// PyQuest Arena — Platform Runtime Configuration
// Connected to the dedicated multi-course Supabase project (pyquest-platform).
// Never point this file at the legacy Fall CP1 Supabase project.
(() => {
  "use strict";

  const defaults = {
    supabaseUrl: "https://zyplkmcsyuszichysxvf.supabase.co",
    supabasePublishableKey: "sb_publishable_pr3MjMvdBbNhf3f3a6-3RQ_F43YjPEh",
    platformName: "PyQuest Arena"
  };

  const existing =
    globalThis.PQ_PLATFORM_CONFIG && typeof globalThis.PQ_PLATFORM_CONFIG === "object"
      ? globalThis.PQ_PLATFORM_CONFIG
      : {};

  globalThis.PQ_PLATFORM_CONFIG = Object.assign({}, defaults, existing);
})();
