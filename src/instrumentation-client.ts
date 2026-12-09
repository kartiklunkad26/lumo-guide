import { initBotId } from "botid/client/core";

// BotID: the browser attaches a challenge to these requests; /api/chat verifies it
// so scripts can't call the model on our bill.
initBotId({
  protect: [{ path: "/api/chat", method: "POST" }],
});
