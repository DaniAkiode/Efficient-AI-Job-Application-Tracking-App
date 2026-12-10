import { initBotId } from "botid/client/core";

// Vercel BotID checks that these forms are sent by a person, not a bot. Each
// form's server action checks the answer. See src/lib/protection.ts.
initBotId({
  protect: [
    { path: "/jobs/*", method: "POST" },
    { path: "/signup", method: "POST" },
    { path: "/login", method: "POST" },
    { path: "/forgot-password", method: "POST" },
  ],
});
