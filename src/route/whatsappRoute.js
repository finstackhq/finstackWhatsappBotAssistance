const express = require("express");
const { handleIncoming } = require("../messageHandler");

const router = express.Router();

const VERIFY_TOKEN =
  process.env.WHATSAPP_VERIFY_TOKEN || "finstack_verify_token";

// Meta calls this once to verify your webhook URL
router.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("WhatsApp webhook verified");
    res.status(200).send(challenge);
    return;
  }
  res.sendStatus(403);
});

// Meta sends all incoming messages here
router.post("/webhook", (req, res) => {
  const body = req.body;

  if (body.object !== "whatsapp_business_account") {
    res.sendStatus(404);
    return;
  }

  // Respond immediately — Meta requires a fast 200
  res.sendStatus(200);

  const entries = body.entry || [];
  for (const entry of entries) {
    const changes = entry.changes || [];
    for (const change of changes) {
      const value = change.value;
      if (!value) continue;

      const messages = value.messages || [];
      for (const message of messages) {
        const from = message.from;
        if (!from) continue;

        if (message.type === "text") {
          const text = message.text && message.text.body;
          if (!text) continue;
          handleIncoming(from, text, null).catch(console.error);
        } else if (message.type === "image") {
          // User sent an image — pass media ID so messageHandler can download it
          const mediaId = message.image && message.image.id;
          const caption = (message.image && message.image.caption) || "";
          handleIncoming(from, caption || "__IMAGE__", mediaId).catch(
            console.error,
          );
        }
        // Other types (audio, video, sticker, etc.) are silently ignored
      }
    }
  }
});

module.exports = router;
