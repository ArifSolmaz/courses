// PyQuest Arena — Platform Runtime Configuration
// Populate supabaseUrl and supabasePublishableKey in Step 2 once the new
// multi-course Supabase project is provisioned. Never point this file at the
// legacy Fall CP1 Supabase project.
(() => {
  "use strict";

  const defaults = {
    supabaseUrl: "",
    supabasePublishableKey: "",
    platformName: "PyQuest Arena"
  };

  const existing =
    globalThis.PQ_PLATFORM_CONFIG && typeof globalThis.PQ_PLATFORM_CONFIG === "object"
      ? globalThis.PQ_PLATFORM_CONFIG
      : {};

  globalThis.PQ_PLATFORM_CONFIG = Object.assign({}, defaults, existing);
})();
