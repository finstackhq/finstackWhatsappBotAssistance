const axios = require("axios");
const cloudinary = require("cloudinary").v2;

const WA_TOKEN = process.env.WHATSAPP_TOKEN || "";
const WA_PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
const WA_API_VERSION = "v19.0";
const WA_BASE = `https://graph.facebook.com/${WA_API_VERSION}/${WA_PHONE_ID}/messages`;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log(
  "[WA] Token present:",
  !!WA_TOKEN,
  "| Phone ID present:",
  !!WA_PHONE_ID,
);

/**
 * Send a plain text message via WhatsApp.
 */
async function sendText(to, text) {
  console.log(`[WA] sendText called → to: ${to}`);
  if (!WA_TOKEN || !WA_PHONE_ID) {
    console.warn(
      "[WA] Missing credentials — token:",
      !!WA_TOKEN,
      "phoneId:",
      !!WA_PHONE_ID,
    );
    return;
  }
  try {
    const res = await axios.post(
      WA_BASE,
      { messaging_product: "whatsapp", to, type: "text", text: { body: text } },
      {
        headers: {
          Authorization: `Bearer ${WA_TOKEN}`,
          "Content-Type": "application/json",
        },
      },
    );
    console.log("[WA] Sent successfully:", res.status);
  } catch (err) {
    console.error("[WA] FAILED:", err?.response?.status);
    console.error("[WA] ERROR:", JSON.stringify(err?.response?.data));
  }
}

/**
 * Send an image via a public URL.
 * Used to deliver Alipay QR barcodes so the buyer can scan them.
 */
async function sendImage(to, url, caption = "") {
  console.log(`[WA] sendImage called → to: ${to}, url: ${url}`);
  if (!WA_TOKEN || !WA_PHONE_ID) {
    console.warn("[WA] Missing credentials — cannot send image");
    return;
  }
  try {
    const body = {
      messaging_product: "whatsapp",
      to,
      type: "image",
      image: { link: url },
    };
    if (caption) body.image.caption = caption;
    const res = await axios.post(WA_BASE, body, {
      headers: {
        Authorization: `Bearer ${WA_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
    console.log("[WA] Image sent successfully:", res.status);
  } catch (err) {
    console.error("[WA] Image send FAILED:", err?.response?.status);
    console.error("[WA] Image ERROR:", JSON.stringify(err?.response?.data));
  }
}

/**
 * Downloads a WhatsApp media file by its media ID.
 * Returns { buffer, mimeType }.
 */
async function downloadMedia(mediaId) {
  // Step 1 — get the temporary download URL from WhatsApp
  const metaRes = await axios.get(
    `https://graph.facebook.com/${WA_API_VERSION}/${mediaId}`,
    { headers: { Authorization: `Bearer ${WA_TOKEN}` } },
  );
  const downloadUrl = metaRes.data.url;
  const mimeType = metaRes.data.mime_type;

  // Step 2 — download the raw bytes
  const fileRes = await axios.get(downloadUrl, {
    responseType: "arraybuffer",
    headers: { Authorization: `Bearer ${WA_TOKEN}` },
  });

  return { buffer: Buffer.from(fileRes.data), mimeType };
}

/**
 * Uploads an image buffer to Cloudinary.
 * Returns the public secure_url (https://res.cloudinary.com/...).
 */
async function uploadToStorage(buffer, mimeType) {
  return new Promise((resolve, reject) => {
    const ext = (mimeType || "image/jpeg").split("/")[1] || "jpg";
    cloudinary.uploader
      .upload_stream(
        { folder: "alipay-qr", format: ext, resource_type: "image" },
        (err, result) => {
          if (err) return reject(err);
          resolve(result.secure_url);
        },
      )
      .end(buffer);
  });
}

// ✅ Single export — all four functions available
module.exports = { sendText, sendImage, downloadMedia, uploadToStorage };
