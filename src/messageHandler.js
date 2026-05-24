// const { getSession, saveSession, clearSession } = require("./session");
// const {
//   sendText,
//   sendImage,
//   downloadMedia,
//   uploadToStorage,
// } = require("./whatsapp");
// const api = require("./finstackApi");

// const WELCOME_SCREEN = `Welcome to *Finstack Bot*!

// Please choose an option:

// 1️⃣  Login — I already have an account
// 2️⃣  Register — Create a new account`;

// const MAIN_MENU = `*Finstack Bot Menu*

// Please reply with a number:

// 1️⃣  Check Balances
// 2️⃣  Recent Transactions
// 3️⃣  My Orders (Trades)
// 4️⃣  P2P Marketplace
// 5️⃣  My Profile
// 6️⃣  KYC Verification
// 7️⃣  Deposit
// 8️⃣  Withdraw

// 0️⃣  Logout`;

// function formatDate(iso) {
//   return new Date(iso).toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatAmount(n, currency = "") {
//   const formatted = Number(n).toLocaleString("en-US", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 6,
//   });
//   return currency ? `${currency} ${formatted}` : formatted;
// }

// function formatAd(ad, i) {
//   const seller = ad.userId
//     ? `${ad.userId.firstName || ""} ${ad.userId.lastName || ""}`.trim()
//     : "Merchant";
//   return (
//     `${i + 1}. *${ad.type}* ${ad.asset}/${ad.fiat}\n` +
//     `   Rate: ${formatAmount(ad.price)} ${ad.fiat}\n` +
//     `   Limits: ${formatAmount(ad.minLimit)} – ${formatAmount(ad.maxLimit)} ${ad.fiat}\n` +
//     `   Available: ${formatAmount(ad.availableAmount)} ${ad.asset}\n` +
//     `   Seller: ${seller}\n` +
//     `   Payment: ${(ad.paymentMethods || []).join(", ")}\n` +
//     `   Note: ${ad.instructions || "-"}`
//   );
// }

// function formatTradeStatus(trade) {
//   const ref = trade.reference || "N/A";
//   const status = trade.status || "Unknown";
//   const side = trade.side || trade.type || "TRADE";
//   const fiat = trade.currencySource || trade.fiat || "Fiat";
//   const crypto = trade.currencyTarget || trade.asset || "Crypto";
//   const amountFiat = formatAmount(trade.amountFiat || trade.amountSource || 0);
//   const amountCrypto = formatAmount(
//     trade.amountCrypto || trade.amountTarget || 0,
//   );

//   let paymentInfo = "";
//   if (trade.paymentDetails) {
//     const pd = trade.paymentDetails;
//     if (pd.type === "ALIPAY") {
//       paymentInfo = `\nAlipay Name: ${pd.alipayAccountName || "-"}\nAlipay Email: ${pd.alipayEmail || "-"}`;
//     } else {
//       paymentInfo = `\nBank: ${pd.bankName || "-"}\nAccount Name: ${pd.accountName || "-"}\nAccount Number: ${pd.accountNumber || "-"}`;
//     }
//   }

//   return (
//     `🔄 *Trade Details*\n\n` +
//     `Ref: ${ref}\n` +
//     `Status: ${status}\n` +
//     `Type: ${side} ${crypto}\n` +
//     `Amount: ${amountFiat} ${fiat} / ${amountCrypto} ${crypto}` +
//     paymentInfo
//   );
// }

// // ─── P2P HELPERS ───────────────────────────────────────────────────────────────

// /**
//  * Returns the trade action menu text appropriate for the user's role (BUY/SELL).
//  */
// function _p2pTradeMenu(tradeType) {
//   if ((tradeType || "").toUpperCase() === "SELL") {
//     return (
//       `📋 *Trade Actions (SELL)*\n\n` +
//       `• Type *received* — once you have received the fiat payment\n` +
//       `• Type *status* — check the current trade status\n` +
//       `• Type *dispute* — raise a dispute with the merchant\n` +
//       `• Type *cancel* — cancel this trade\n` +
//       `• Type *0* — return to main menu`
//     );
//   }
//   // BUY (default)
//   return (
//     `📋 *Trade Actions (BUY)*\n\n` +
//     `• Type *paid* — once you have sent the payment to the merchant\n` +
//     `• Type *status* — check the current trade status\n` +
//     `• Type *dispute* — raise a dispute with the merchant\n` +
//     `• Type *cancel* — cancel this trade\n` +
//     `• Type *0* — return to main menu`
//   );
// }

// /**
//  * Calls the API to initiate a P2P trade, handles the response (including
//  * Alipay QR delivery), and moves the session to P2P_ACTIVE_TRADE.
//  */
// async function _p2pInitiateTrade(
//   phone,
//   session,
//   sendText,
//   sendImage,
//   api,
//   saveSession,
// ) {
//   const p2p = session.p2p;
//   const adId = p2p.selectedAd._id || p2p.selectedAd.id;
//   const amountSource = p2p.amountSource;
//   const tradeType = (p2p.tradeType || "BUY").toUpperCase();

//   const extra = {};
//   if (tradeType === "SELL" && p2p.paymentDetails) {
//     extra.paymentDetails = p2p.paymentDetails;
//   }

//   await sendText(phone, "⏳ Initiating trade, please wait...");

//   let trade;
//   try {
//     const res = await api.initiateTrade(
//       session.token,
//       adId,
//       amountSource,
//       extra,
//     );
//     // API may return { trade: {...} } or { data: {...} } or the object directly
//     trade = res.trade || res.data || res;
//   } catch (err) {
//     await sendText(
//       phone,
//       `❌ Could not initiate trade: ${api.safeApiError(err)}\n\nPlease try again or choose a different ad.`,
//     );
//     session.state = "P2P_SELECT_AD";
//     saveSession(phone, session);
//     return;
//   }

//   const ref = trade.reference || trade.tradeReference || trade._id || "N/A";
//   session.p2p.tradeReference = ref;
//   session.p2p.tradeType = tradeType;
//   session.state = "P2P_ACTIVE_TRADE";
//   saveSession(phone, session);

//   // ── Build confirmation message ──────────────────────────────────────────────
//   function pf(v) {
//     return v.find((x) => x !== undefined && x !== null && x !== "");
//   }
//   const cryptoAmt =
//     pf([trade.amountCrypto, trade.amountTarget, trade.cryptoAmount]) || "N/A";
//   const fiatAmt = Number(
//     pf([trade.amountFiat, trade.amountSource, trade.fiatAmount]) || 0,
//   ).toLocaleString();
//   const cryptoLabel = (
//     pf([trade.currencyTarget, trade.cryptoType, trade.asset]) || "Crypto"
//   ).replace("CNGN", "NGN");
//   const fiatLabel = (
//     trade.currencySource ||
//     trade.fiatCurrency ||
//     trade.fiat ||
//     "Fiat"
//   ).replace("CNGN", "NGN");

//   let confirmMsg =
//     `✅ *Trade Initiated!*\n\n` +
//     `Reference: *${ref}*\n` +
//     `Type: ${tradeType} ${cryptoLabel}\n` +
//     `Crypto: ${cryptoAmt} ${cryptoLabel}\n` +
//     `Fiat: ${fiatAmt} ${fiatLabel}\n\n`;

//   // ── Payment instructions ────────────────────────────────────────────────────
//   if (tradeType === "BUY") {
//     // Merchant's payment details may come back on the trade object
//     const pd = trade.paymentDetails || trade.merchantPaymentDetails;
//     if (pd) {
//       if (pd.type === "ALIPAY") {
//         confirmMsg +=
//           `💳 *Merchant Alipay Details*\n` +
//           `Name: ${pd.alipayAccountName || "-"}\n` +
//           `Email: ${pd.alipayEmail || "-"}\n\n`;
//         // Send QR image if available
//         if (
//           pd.alipayQrImage &&
//           !pd.alipayQrImage.startsWith("whatsapp-media:")
//         ) {
//           await sendText(phone, confirmMsg);
//           await sendImage(phone, pd.alipayQrImage, "Merchant Alipay QR Code");
//           confirmMsg = "";
//         }
//       } else {
//         confirmMsg +=
//           `🏦 *Merchant Bank Details*\n` +
//           `Bank: ${pd.bankName || "-"}\n` +
//           `Account Name: ${pd.accountName || "-"}\n` +
//           `Account Number: ${pd.accountNumber || "-"}\n\n`;
//       }
//     }
//     confirmMsg += `Please send the payment to the merchant and then type *paid* to confirm.\n\n`;
//   } else {
//     // SELL — user waits for buyer to pay
//     confirmMsg += `⏳ Waiting for the buyer to send the payment.\nType *received* once the fiat arrives in your account.\n\n`;
//   }

//   confirmMsg += _p2pTradeMenu(tradeType);
//   await sendText(phone, confirmMsg);
// }

// // ───────────────────────────────────────────────────────────────────────────────

// async function handleIncoming(phone, text, mediaId = null) {
//   console.log(`[BOT] Received from ${phone}: "${text}"`);
//   const input = text.trim();
//   const session = getSession(phone);

//   try {
//     switch (session.state) {
//       // ─── WELCOME SCREEN ────────────────────────────────────────────────────
//       case "AWAIT_LOGIN_EMAIL": {
//         if (input === "1") {
//           session.state = "AWAIT_LOGIN_EMAIL_INPUT";
//           saveSession(phone, session);
//           await sendText(phone, "Please enter your registered email address:");
//           return;
//         }
//         if (input === "2") {
//           session.state = "REGISTER_FIRSTNAME";
//           session.reg = {};
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Let's create your account! What is your *first name*?",
//           );
//           return;
//         }
//         await sendText(
//           phone,
//           "Please reply with *1* to Login or *2* to Register.\n\n" +
//             WELCOME_SCREEN,
//         );
//         return;
//       }

//       // ─── LOGIN: COLLECT EMAIL ──────────────────────────────────────────────
//       case "AWAIT_LOGIN_EMAIL_INPUT": {
//         if (!input.includes("@")) {
//           await sendText(phone, "⚠️ Please enter a valid email address:");
//           return;
//         }
//         session.tempEmail = input.toLowerCase();
//         session.state = "AWAIT_LOGIN_PASSWORD";
//         saveSession(phone, session);
//         await sendText(phone, "Please enter your password:");
//         return;
//       }

//       // ─── LOGIN: COLLECT PASSWORD ───────────────────────────────────────────
//       case "AWAIT_LOGIN_PASSWORD": {
//         if (!session.tempEmail) {
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Session expired. Let's start over:\n\n" + WELCOME_SCREEN,
//           );
//           return;
//         }
//         await sendText(phone, "⏳ Logging you in...");
//         try {
//           const loginRes = await api.login(session.tempEmail, input);
//           session.token = loginRes.token;
//           session.state = "MENU";
//           session.tempEmail = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ Login successful! Welcome back, *${loginRes.firstName}*!\n\n` +
//               MAIN_MENU,
//           );
//         } catch (err) {
//           const errMsg = api.safeApiError(err);
//           if (errMsg.toLowerCase().includes("not verified")) {
//             session.unverifiedEmail = session.tempEmail;
//             session.tempEmail = undefined;
//             session.state = "AWAIT_VERIFY_RESEND";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `⚠️ Your email is not verified.\n\nReply *resend* to resend the verification email, or *back* to return to the welcome screen.`,
//             );
//             return;
//           }
//           session.tempEmail = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ Login failed: ${errMsg}\n\nPlease try again:\n\n` +
//               WELCOME_SCREEN,
//           );
//         }
//         return;
//       }

//       // ─── RESEND VERIFICATION ───────────────────────────────────────────────
//       case "AWAIT_VERIFY_RESEND": {
//         if (input.toLowerCase() === "resend") {
//           try {
//             await api.resendVerification(session.unverifiedEmail);
//             await sendText(
//               phone,
//               `✅ Verification email resent to *${session.unverifiedEmail}*.\n\nCheck your inbox, click the link, then come back and log in.\n\n` +
//                 WELCOME_SCREEN,
//             );
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ Could not resend: ${api.safeApiError(err)}\n\n` +
//                 WELCOME_SCREEN,
//             );
//           }
//         } else {
//           await sendText(phone, WELCOME_SCREEN);
//         }
//         session.unverifiedEmail = undefined;
//         session.state = "AWAIT_LOGIN_EMAIL";
//         saveSession(phone, session);
//         return;
//       }

//       // ─── REGISTRATION FLOW ─────────────────────────────────────────────────
//       case "REGISTER_FIRSTNAME": {
//         if (!input || input.length < 2) {
//           await sendText(phone, "Please enter a valid first name:");
//           return;
//         }
//         session.reg.firstName = input;
//         session.state = "REGISTER_LASTNAME";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *last name*?");
//         return;
//       }

//       case "REGISTER_LASTNAME": {
//         if (!input || input.length < 2) {
//           await sendText(phone, "Please enter a valid last name:");
//           return;
//         }
//         session.reg.lastName = input;
//         session.state = "REGISTER_EMAIL";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *email address*?");
//         return;
//       }

//       case "REGISTER_EMAIL": {
//         if (!input.includes("@")) {
//           await sendText(phone, "⚠️ Please enter a valid email address:");
//           return;
//         }
//         session.reg.email = input.toLowerCase();
//         session.state = "REGISTER_PASSWORD";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Create a *password*:\n\n_(Min 8 characters, uppercase, lowercase, number, special character)_",
//         );
//         return;
//       }

//       case "REGISTER_PASSWORD": {
//         if (input.length < 8) {
//           await sendText(phone, "⚠️ Password must be at least 8 characters:");
//           return;
//         }
//         session.reg.password = input;
//         session.state = "REGISTER_CONFIRM_PASSWORD";
//         saveSession(phone, session);
//         await sendText(phone, "Please *confirm your password*:");
//         return;
//       }

//       case "REGISTER_CONFIRM_PASSWORD": {
//         if (input !== session.reg.password) {
//           await sendText(
//             phone,
//             "⚠️ Passwords do not match. Enter your password again:",
//           );
//           session.state = "REGISTER_PASSWORD";
//           saveSession(phone, session);
//           return;
//         }
//         await sendText(phone, "⏳ Creating your account...");
//         try {
//           await api.register(session.reg);
//           const regEmail = session.reg.email;
//           const regName = session.reg.firstName;
//           session.reg = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ Account created for *${regName}*! 🎉\n\n📧 Verification email sent to *${regEmail}*.\n\nClick the link to verify, then come back and login.\n\n` +
//               WELCOME_SCREEN,
//           );
//         } catch (err) {
//           session.reg = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ Registration failed: ${api.safeApiError(err)}\n\n` +
//               WELCOME_SCREEN,
//           );
//         }
//         return;
//       }

//       // ─── MAIN MENU ─────────────────────────────────────────────────────────
//       case "MENU": {
//         if (!session.token) {
//           clearSession(phone);
//           await sendText(
//             phone,
//             "Your session has expired.\n\n" + WELCOME_SCREEN,
//           );
//           return;
//         }

//         switch (input) {
//           case "1": {
//             await sendText(phone, "⏳ Fetching your balances...");
//             try {
//               const balances = await api.getDashboardBalances(session.token);
//               const balanceList = balances.data;
//               if (!balanceList || balanceList.length === 0) {
//                 await sendText(
//                   phone,
//                   "💰 No wallet balances found.\n\n" + MAIN_MENU,
//                 );
//                 return;
//               }
//               const lines = balanceList.map((b) =>
//                 b.error
//                   ? `• ${b.currency}: Unavailable`
//                   : `• *${b.currency}*: ${formatAmount(b.balance.total)}`,
//               );
//               await sendText(
//                 phone,
//                 `💰 *Your Wallet Balances*\n\n${lines.join("\n")}\n\n${MAIN_MENU}`,
//               );
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "2": {
//             session.txnPage = 1;
//             saveSession(phone, session);
//             await sendText(phone, "⏳ Fetching your recent transactions...");
//             try {
//               const data = await api.getMyTransactions(session.token, {
//                 page: 1,
//                 limit: 5,
//               });
//               const txns =
//                 data.transactions || (data.data && data.data.transactions);
//               const totalPages = data.totalPages || 1;
//               if (!txns || txns.length === 0) {
//                 await sendText(
//                   phone,
//                   "📄 No transactions found yet.\n\n" + MAIN_MENU,
//                 );
//                 return;
//               }
//               const lines = txns.map((t, i) => {
//                 const s =
//                   t.status === "COMPLETED"
//                     ? "Completed"
//                     : t.status === "PENDING"
//                       ? "Pending"
//                       : "Failed";
//                 return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
//               });
//               let message = `📄 *Recent Transactions (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//               if (totalPages > 1) message += "Reply *next* to see more.\n\n";
//               message += MAIN_MENU;
//               await sendText(phone, message);
//               session.state = totalPages > 1 ? "TXN_PAGINATION" : "MENU";
//               session.txnTotalPages = totalPages;
//               saveSession(phone, session);
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "3": {
//             session.orderPage = 1;
//             saveSession(phone, session);
//             await sendText(phone, "⏳ Fetching your orders...");
//             try {
//               const data = await api.getMyOrders(session.token, 1, 5);
//               const trades = data.trades || [];
//               const total = data.total || 0;
//               const pageSize = data.pageSize || 5;
//               const totalPages = Math.ceil(total / pageSize) || 1;
//               if (!trades || trades.length === 0) {
//                 await sendText(phone, "🔄 You have no orders.\n\n" + MAIN_MENU);
//                 return;
//               }
//               const lines = trades.map((o, i) => {
//                 const s =
//                   o.status === "COMPLETED"
//                     ? "Completed"
//                     : o.status === "PENDING"
//                       ? "Pending"
//                       : o.status === "DISPUTED" ||
//                           o.status === "DISPUTE_PENDING"
//                         ? "Dispute"
//                         : o.status === "CANCELLED_REVERSED"
//                           ? "Cancelled"
//                           : o.status || "Unknown";
//                 return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
//               });
//               let message = `🔄 *My Recent Orders (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//               if (totalPages > 1)
//                 message += "Reply *next* to see more orders.\n\n";
//               message += MAIN_MENU;
//               await sendText(phone, message);
//               session.state = totalPages > 1 ? "ORDER_PAGINATION" : "MENU";
//               session.orderTotalPages = totalPages;
//               saveSession(phone, session);
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "4": {
//             // ── P2P: Step 1 — show pair selector ─────────────────────────────
//             const P2P_PAIRS = [
//               "USDC → NGN",
//               "GHS → USDC",
//               "GHS → NGN",
//               "XAF → USDC",
//               "XAF → NGN",
//               "XOF → USDC",
//               "XOF → NGN",
//               "RMB → USDC",
//               "RMB → NGN",
//             ];
//             session.p2p = { pairs: P2P_PAIRS };
//             session.state = "P2P_SELECT_PAIR";
//             saveSession(phone, session);
//             let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
//             P2P_PAIRS.forEach((p, i) => {
//               pairMsg += `${i + 1}. ${p}\n`;
//             });
//             pairMsg +=
//               "\nReply with a number (1–9), or *0* to go back to the main menu.";
//             await sendText(phone, pairMsg);
//             break;
//           }

//           case "5": {
//             await sendText(phone, "⏳ Fetching your profile...");
//             try {
//               const profileRes = await api.getProfile(session.token);
//               const profile =
//                 profileRes && profileRes.data ? profileRes.data : profileRes;
//               await sendText(
//                 phone,
//                 `👤 *My Profile*\n\nName: ${profile.firstName} ${profile.lastName}\nEmail: ${profile.email}\nKYC Status: ${profile.kycStatus || "Not submitted"}\n\n${MAIN_MENU}`,
//               );
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "6": {
//             await sendText(
//               phone,
//               "🔗 To complete your KYC verification, please visit our website:\n\nhttps://www.usefinstack.co/dashboard/settings\n\nIf you are asked to log in, please do so. After login, click ‘Settings’ to complete your KYC. Once completed, return here to continue using the bot.",
//             );
//             break;
//           }

//           case "7": {
//             // Deposit is NGN → CNGN only via bank transfer
//             session.state = "DEPOSIT_AMOUNT";
//             session.deposit = { fiatCurrency: "NGN", stablecoin: "CNGN" };
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `💵 *Deposit NGN → CNGN*

// How much NGN do you want to deposit?
// _(e.g. 1000)_`,
//             );
//             break;
//           }

//           case "8": {
//             session.state = "WITHDRAW_TYPE";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               "� Reply with *fiat* for bank withdrawal or *crypto* for crypto withdrawal:",
//             );
//             break;
//           }

//           case "0": {
//             clearSession(phone);
//             await sendText(
//               phone,
//               "👋 Logged out successfully.\n\n" + WELCOME_SCREEN,
//             );
//             break;
//           }

//           default: {
//             await sendText(phone, `⚠️ Invalid option.\n\n${MAIN_MENU}`);
//           }
//         }
//         break;
//       }

//       // ─── ADS PAGINATION: redirect legacy state into new P2P flow ──────────
//       case "ADS_PAGINATION": {
//         // Old state — redirect to new P2P entry
//         session.state = "MENU";
//         session.adsAll = undefined;
//         session.adsPage = undefined;
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `Please reply with *4* to open the P2P Marketplace.\n\n${MAIN_MENU}`,
//         );
//         return;
//       }

//       // ─────────────────────────────────────────────────────────────────────────
//       // P2P MARKETPLACE FLOW (mirrors Telegram bot)
//       //
//       // States:
//       //   P2P_SELECT_PAIR     — pick currency pair from numbered list
//       //   P2P_SELECT_TYPE     — BUY or SELL
//       //   P2P_SELECT_AD       — browse + paginate filtered ads, pick one
//       //   P2P_CONFIRM_AD      — review selected ad, type "confirm"
//       //   P2P_ENTER_AMOUNT    — enter fiat amount (validated against min/max)
//       //   P2P_PAYMENT_METHOD  — SELL only: bank or Alipay
//       //   P2P_PAYMENT_DETAILS — SELL only: collect bank or Alipay details
//       //   P2P_ACTIVE_TRADE    — trade management: paid/received/status/cancel/dispute + OTP
//       // ─────────────────────────────────────────────────────────────────────────

//       case "P2P_SELECT_PAIR": {
//         const P2P_PAIRS = [
//           "USDC → NGN",
//           "GHS → USDC",
//           "GHS → NGN",
//           "XAF → USDC",
//           "XAF → NGN",
//           "XOF → USDC",
//           "XOF → NGN",
//           "RMB → USDC",
//           "RMB → NGN",
//         ];

//         if (input === "0") {
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           await sendText(phone, MAIN_MENU);
//           return;
//         }
//         const pairIdx = parseInt(input, 10) - 1;
//         if (isNaN(pairIdx) || pairIdx < 0 || pairIdx >= P2P_PAIRS.length) {
//           await sendText(
//             phone,
//             `⚠️ Please reply with a number between 1 and ${P2P_PAIRS.length}, or *0* to go back.`,
//           );
//           return;
//         }
//         const selectedPair = P2P_PAIRS[pairIdx];
//         const [pFrom, pTo] = selectedPair.split("→").map((s) => s.trim());
//         session.p2p.selectedPair = selectedPair;
//         session.p2p.pairFrom = pFrom;
//         session.p2p.pairTo = pTo;
//         session.state = "P2P_SELECT_TYPE";
//         saveSession(phone, session);
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         await sendText(
//           phone,
//           `💱 *${dFrom} → ${dTo}*\n\n` +
//             `What do you want to do?\n\n` +
//             `1️⃣  BUY ${dTo} (pay with ${dFrom})\n` +
//             `2️⃣  SELL ${dTo} (receive ${dFrom})\n\n` +
//             `Reply *1* or *2*, or *0* to go back.`,
//         );
//         return;
//       }

//       case "P2P_SELECT_TYPE": {
//         if (input === "0") {
//           session.state = "P2P_SELECT_PAIR";
//           saveSession(phone, session);
//           const P2P_PAIRS = [
//             "USDC → NGN",
//             "GHS → USDC",
//             "GHS → NGN",
//             "XAF → USDC",
//             "XAF → NGN",
//             "XOF → USDC",
//             "XOF → NGN",
//             "RMB → USDC",
//             "RMB → NGN",
//           ];
//           let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
//           P2P_PAIRS.forEach((p, i) => {
//             pairMsg += `${i + 1}. ${p}\n`;
//           });
//           pairMsg +=
//             "\nReply with a number (1–9), or *0* to go back to the main menu.";
//           await sendText(phone, pairMsg);
//           return;
//         }
//         if (input !== "1" && input !== "2") {
//           await sendText(
//             phone,
//             "Please reply *1* to BUY or *2* to SELL, or *0* to go back.",
//           );
//           return;
//         }
//         const userIntent = input === "1" ? "BUY" : "SELL";
//         // If user BUYs → show SELL ads from merchants; if user SELLs → show BUY ads
//         const adTypeToShow = userIntent === "BUY" ? "SELL" : "BUY";
//         session.p2p.userIntent = userIntent;
//         session.p2p.adTypeToShow = adTypeToShow;
//         saveSession(phone, session);

//         await sendText(phone, "🔄 Loading available ads...");

//         // pairFrom = the fiat currency (XAF, GHS, RMB, XOF, GHS, USDC)
//         // pairTo   = the asset/crypto (CNGN, USDC)
//         // Backend stores: asset=CNGN/USDC, fiat=XAF/GHS/etc
//         // NGN is stored as CNGN in the backend
//         const pFrom = session.p2p.pairFrom; // e.g. "XAF"
//         const pTo = session.p2p.pairTo; // e.g. "NGN"
//         function toBackend(c) {
//           return c === "NGN" ? "CNGN" : c;
//         }
//         const backendAsset = toBackend(pTo); // CNGN
//         const backendFiat = toBackend(pFrom); // XAF

//         let ads = [];
//         try {
//           const response = await api.getMarketplaceAds({
//             asset: backendAsset,
//             fiat: backendFiat,
//             type: adTypeToShow,
//             limit: 100,
//             page: 1,
//           });
//           const rawAds = Array.isArray(response)
//             ? response
//             : Array.isArray(response?.data)
//               ? response.data
//               : Array.isArray(response?.data?.data)
//                 ? response.data.data
//                 : Array.isArray(response?.ads)
//                   ? response.ads
//                   : Array.isArray(response?.results)
//                     ? response.results
//                     : [];

//           // Client-side filter: API may return unfiltered results, so enforce match here
//           ads = rawAds.filter((ad) => {
//             const adAsset = (ad.asset || "").toUpperCase();
//             const adFiat = (ad.fiat || "").toUpperCase();
//             const adType = (ad.type || "").toUpperCase();
//             return (
//               adAsset === backendAsset.toUpperCase() &&
//               adFiat === backendFiat.toUpperCase() &&
//               adType === adTypeToShow.toUpperCase()
//             );
//           });

//           console.log(
//             `[P2P] Pair ${pFrom}→${pTo} | adType=${adTypeToShow} | raw=${rawAds.length} | filtered=${ads.length}`,
//           );
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not load ads: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;

//         if (!ads || ads.length === 0) {
//           await sendText(
//             phone,
//             `😕 No ${userIntent} ads available for ${dFrom} → ${dTo} right now.\n\n` +
//               `Reply *0* to go back.`,
//           );
//           session.state = "P2P_SELECT_TYPE";
//           saveSession(phone, session);
//           return;
//         }

//         session.p2p.filteredAds = ads;
//         session.p2p.adsPage = 1;
//         saveSession(phone, session);

//         const PAGE_SIZE = 5;
//         const totalPages = Math.ceil(ads.length / PAGE_SIZE);
//         const pageAds = ads.slice(0, PAGE_SIZE);

//         // ad.price always = "how much fiat (dFrom) per 1 asset unit (dTo/CNGN)"
//         // So correct display is always: "1 {dTo} = {price} {dFrom}"
//         function p2pFmt(ad, globalIdx) {
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//           const rl =
//             rv && isFinite(Number(rv)) && Number(rv) > 0
//               ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//               : "Rate: N/A";
//           const minA =
//             pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//           const maxA =
//             pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//           const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//           const mer =
//             (typeof uo === "object"
//               ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                 uo.username
//               : null) || "Merchant";
//           const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
//           const payType =
//             (ad.paymentMethods || []).join(", ") ||
//             ad.paymentDetails?.type ||
//             "—";
//           return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
//         }

//         const lines = pageAds.map((ad, i) => p2pFmt(ad, i));
//         let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
//         msg += lines.join("\n\n");
//         msg += `\n\nReply with the *ad number* to select it.`;
//         if (totalPages > 1) msg += " Reply *next* for more ads.";
//         msg += " Reply *0* to go back.";
//         await sendText(phone, msg);
//         session.state = "P2P_SELECT_AD";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_SELECT_AD": {
//         const t = input.trim().toLowerCase();
//         const filteredAds = session.p2p.filteredAds || [];
//         const PAGE_SIZE = 5;
//         const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
//         const pFrom = session.p2p.pairFrom;
//         const pTo = session.p2p.pairTo;
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         const userIntent = session.p2p.userIntent;

//         function p2pFmt2(ad, globalIdx) {
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//           const rl =
//             rv && isFinite(Number(rv)) && Number(rv) > 0
//               ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//               : "Rate: N/A";
//           const minA =
//             pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//           const maxA =
//             pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//           const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//           const mer =
//             (typeof uo === "object"
//               ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                 uo.username
//               : null) || "Merchant";
//           const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
//           const payType =
//             (ad.paymentMethods || []).join(", ") ||
//             ad.paymentDetails?.type ||
//             "—";
//           return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
//         }

//         if (t === "0") {
//           session.state = "P2P_SELECT_TYPE";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `What do you want to do?\n\n1️⃣  BUY ${dTo}\n2️⃣  SELL ${dTo}\n\nReply *1* or *2*, or *0* to go back.`,
//           );
//           return;
//         }

//         if (t === "next") {
//           const newPage = Math.min((session.p2p.adsPage || 1) + 1, totalPages);
//           session.p2p.adsPage = newPage;
//           saveSession(phone, session);
//           const start = (newPage - 1) * PAGE_SIZE;
//           const pageAds = filteredAds.slice(start, start + PAGE_SIZE);
//           const lines = pageAds.map((ad, i) => p2pFmt2(ad, start + i));
//           let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page ${newPage}/${totalPages})\n\n`;
//           msg += lines.join("\n\n");
//           msg += `\n\nReply with the ad number to select it.`;
//           if (newPage < totalPages) msg += " Reply *next* for more.";
//           msg += " Reply *0* to go back.";
//           await sendText(phone, msg);
//           return;
//         }

//         const adIdx = parseInt(t, 10) - 1;
//         if (isNaN(adIdx) || adIdx < 0 || adIdx >= filteredAds.length) {
//           await sendText(
//             phone,
//             `⚠️ Please reply with an ad number between 1 and ${filteredAds.length}, *next* for more, or *0* to go back.`,
//           );
//           return;
//         }

//         const selectedAd = filteredAds[adIdx];
//         session.p2p.selectedAd = selectedAd;
//         saveSession(phone, session);

//         function pf3(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const rv = pf3([
//           selectedAd.price,
//           selectedAd.rate,
//           selectedAd.unitPrice,
//           selectedAd.amountPerUnit,
//         ]);
//         const rateDisplay =
//           rv && isFinite(Number(rv)) && Number(rv) > 0
//             ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//             : "N/A";
//         const minA =
//           pf3([
//             selectedAd.minLimit,
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//           ]) || "N/A";
//         const maxA =
//           pf3([
//             selectedAd.maxLimit,
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//           ]) || "N/A";
//         const uo =
//           selectedAd.userId ||
//           selectedAd.merchant ||
//           selectedAd.user ||
//           selectedAd.owner;
//         const merchantName =
//           (typeof uo === "object"
//             ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() || uo.username
//             : null) || "Merchant";
//         const payType =
//           selectedAd.paymentDetails?.type ||
//           (selectedAd.paymentMethods || []).join("/") ||
//           "—";
//         const dirLine =
//           userIntent === "BUY"
//             ? `You will *pay ${dFrom}* and receive *${dTo}*.`
//             : `You will *sell ${dTo}* and receive *${dFrom}*.`;

//         await sendText(
//           phone,
//           `✅ *Ad Selected*\n\n` +
//             `Rate: ${rateDisplay}\n` +
//             `Merchant: ${merchantName}\n` +
//             `Trade limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n` +
//             `Payment method: ${payType}\n` +
//             `${dirLine}\n\n` +
//             `Reply *confirm* to continue or *0* to go back.`,
//         );
//         session.state = "P2P_CONFIRM_AD";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_CONFIRM_AD": {
//         const t = input.trim().toLowerCase();
//         if (t === "0") {
//           session.state = "P2P_SELECT_AD";
//           session.p2p.selectedAd = undefined;
//           session.p2p.adsPage = 1;
//           saveSession(phone, session);
//           const filteredAds = session.p2p.filteredAds || [];
//           const PAGE_SIZE = 5;
//           const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
//           const pFrom = session.p2p.pairFrom;
//           const pTo = session.p2p.pairTo;
//           const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//           const dTo = pTo === "CNGN" ? "NGN" : pTo;
//           const userIntent = session.p2p.userIntent;
//           const pageAds = filteredAds.slice(0, PAGE_SIZE);
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const lines = pageAds.map((ad, i) => {
//             const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//             const rl =
//               rv && isFinite(Number(rv)) && Number(rv) > 0
//                 ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//                 : "Rate: N/A";
//             const minA =
//               pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//             const maxA =
//               pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//             const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//             const mer =
//               (typeof uo === "object"
//                 ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                   uo.username
//                 : null) || "Merchant";
//             const avail =
//               ad.availableAmount || ad.amount || ad.balance || "N/A";
//             const pt =
//               (ad.paymentMethods || []).join(", ") ||
//               ad.paymentDetails?.type ||
//               "—";
//             return `${i + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${pt}`;
//           });
//           let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
//           msg += lines.join("\n\n");
//           msg += `\n\nReply with the ad number to select it.`;
//           if (totalPages > 1) msg += " Reply *next* for more ads.";
//           msg += " Reply *0* to go back.";
//           await sendText(phone, msg);
//           return;
//         }
//         if (t !== "confirm") {
//           await sendText(
//             phone,
//             "Reply *confirm* to continue with this ad, or *0* to go back.",
//           );
//           return;
//         }

//         // Prompt for amount
//         const selectedAd = session.p2p.selectedAd;
//         const pFrom = session.p2p.pairFrom;
//         const pTo = session.p2p.pairTo;
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         const userIntent = session.p2p.userIntent;
//         function pf2(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const rv = pf2([
//           selectedAd.price,
//           selectedAd.rate,
//           selectedAd.unitPrice,
//           selectedAd.amountPerUnit,
//         ]);
//         const rateDisplay =
//           rv && isFinite(Number(rv)) && Number(rv) > 0
//             ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//             : "N/A";
//         const minA =
//           pf2([
//             selectedAd.minLimit,
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//           ]) || "N/A";
//         const maxA =
//           pf2([
//             selectedAd.maxLimit,
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//           ]) || "N/A";

//         let prompt =
//           userIntent === "BUY"
//             ? `💸 *How much ${dFrom} do you want to spend to buy ${dTo}?*\n`
//             : `💸 *How much ${dFrom} do you want to receive by selling ${dTo}?*\n`;
//         prompt += `Rate: ${rateDisplay}\n`;
//         prompt += `Enter an amount between *${Number(minA).toLocaleString()}* and *${Number(maxA).toLocaleString()}* ${dFrom}.`;
//         await sendText(phone, prompt);
//         session.state = "P2P_ENTER_AMOUNT";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_ENTER_AMOUNT": {
//         const amount = parseFloat(input.replace(/,/g, ""));
//         if (!isFinite(amount) || amount <= 0) {
//           await sendText(
//             phone,
//             "❌ Invalid amount. Please enter a valid number.",
//           );
//           return;
//         }
//         const selectedAd = session.p2p.selectedAd;
//         function pf3(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const minA = Number(
//           pf3([
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//             selectedAd.minLimit,
//           ]),
//         );
//         const maxA = Number(
//           pf3([
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//             selectedAd.maxLimit,
//           ]),
//         );
//         if (isFinite(minA) && amount < minA) {
//           await sendText(
//             phone,
//             `❌ Amount is below the minimum (${minA.toLocaleString()}). Please enter a higher amount.`,
//           );
//           return;
//         }
//         if (isFinite(maxA) && amount > maxA) {
//           await sendText(
//             phone,
//             `❌ Amount is above the maximum (${maxA.toLocaleString()}). Please enter a lower amount.`,
//           );
//           return;
//         }
//         session.p2p.amountSource = amount;

//         const userIntent = (session.p2p.userIntent || "").toUpperCase();
//         const adType = (selectedAd.type || "").toUpperCase();
//         let tradeType;
//         if (userIntent === "BUY" && adType === "SELL") tradeType = "BUY";
//         else if (userIntent === "SELL" && adType === "BUY") tradeType = "SELL";
//         else tradeType = userIntent;
//         session.p2p.tradeType = tradeType;
//         saveSession(phone, session);

//         if (tradeType === "SELL") {
//           const fiatLabel =
//             session.p2p.pairFrom === "CNGN" ? "NGN" : session.p2p.pairFrom;
//           await sendText(
//             phone,
//             `💳 *How would you like to receive your ${fiatLabel} payment?*\n\n` +
//               `1️⃣  Bank Transfer\n` +
//               `2️⃣  Alipay\n\n` +
//               `Reply *1* or *2*.`,
//           );
//           session.state = "P2P_PAYMENT_METHOD";
//           saveSession(phone, session);
//           return;
//         }

//         // BUY — initiate trade immediately (no payment details from user needed)
//         return await _p2pInitiateTrade(
//           phone,
//           session,
//           sendText,
//           sendImage,
//           api,
//           saveSession,
//         );
//       }

//       case "P2P_PAYMENT_METHOD": {
//         const P2P_BANKS = [
//           { name: "Access Bank", code: "ABNGNGLA" },
//           { name: "Diamond Bank", code: "DBLNNGLA" },
//           { name: "Fidelity Bank", code: "FIDTNGLA" },
//           { name: "FCMB", code: "FCMBNGLA" },
//           { name: "First Bank Of Nigeria", code: "FBNINGLA" },
//           { name: "Guaranty Trust Bank", code: "GTBINGLA" },
//           { name: "Polaris Bank", code: "PRDTNGLA" },
//           { name: "Union Bank", code: "UBNINGLA" },
//           { name: "United Bank for Africa", code: "UNAFNGLA" },
//           { name: "Zenith Bank", code: "ZEIBNGLA" },
//           { name: "Wema Bank", code: "WEMANGLA" },
//           { name: "Kuda Microfinance Bank", code: "KUDANGPC" },
//           { name: "OPay", code: "OPAYNGPC" },
//           { name: "PalmPay", code: "PALMNGPC" },
//           { name: "Moniepoint MFB", code: "MONINGPC" },
//           { name: "Stanbic IBTC Bank", code: "SBICNGLA" },
//           { name: "Sterling Bank", code: "NAMENGLA" },
//           { name: "Ecobank Bank", code: "ECOCNGLA" },
//           { name: "Heritage Bank", code: "HBCLNGLA" },
//           { name: "Keystone Bank", code: "PLNINGLA" },
//           { name: "Unity Bank", code: "ICITNGLA" },
//           { name: "Jaiz Bank", code: "JAIZNGLA" },
//           { name: "Safe Haven MFB", code: "SAHVNGPC" },
//           { name: "Citibank", code: "CITINGLA" },
//           { name: "Standard Chartered Bank", code: "SCBLNGLA" },
//           { name: "Suntrust Bank", code: "SUTGNGLA" },
//           { name: "Providus Bank", code: "PROVNGLA" },
//         ];
//         session.p2p._banks = P2P_BANKS; // store for use in PAYMENT_DETAILS step

//         if (input === "1") {
//           session.p2p.paymentMethodType = "BANK";
//           session.state = "P2P_PAYMENT_DETAILS";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `🏦 *Bank Details*\n\n` +
//               `Enter your bank details in this exact format:\n` +
//               `*Bank Name, Account Name, Account Number*\n\n` +
//               `Example: Access Bank, John Doe, 0123456789`,
//           );
//           return;
//         }
//         if (input === "2") {
//           session.p2p.paymentMethodType = "ALIPAY";
//           session.p2p.alipayStep = "NAME_EMAIL";
//           session.state = "P2P_PAYMENT_DETAILS";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `🇨🇳 *Alipay Details*\n\n` +
//               `Enter your Alipay account name and email separated by a comma.\n\n` +
//               `Format: *Account Name, Email*\n` +
//               `Example: John Doe, john@example.com`,
//           );
//           return;
//         }
//         await sendText(
//           phone,
//           "Please reply *1* for Bank Transfer or *2* for Alipay.",
//         );
//         return;
//       }

//       case "P2P_PAYMENT_DETAILS": {
//         const P2P_BANKS = session.p2p._banks || [];

//         if (session.p2p.paymentMethodType === "BANK") {
//           const parts = input.split(",").map((s) => s.trim());
//           if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
//             await sendText(
//               phone,
//               "❌ Please provide all three details separated by commas.\n\n" +
//                 "Format: *Bank Name, Account Name, Account Number*\n" +
//                 "Example: Access Bank, John Doe, 0123456789",
//             );
//             return;
//           }
//           const [bankName, accountName, accountNumber] = parts;
//           const norm = bankName.trim().toLowerCase();
//           const bank = P2P_BANKS.find((b) => {
//             const bn = b.name.trim().toLowerCase();
//             return bn === norm || bn.includes(norm) || norm.includes(bn);
//           });
//           if (!bank) {
//             const bankList = P2P_BANKS.map((b) => b.name).join(", ");
//             await sendText(
//               phone,
//               `❌ Bank not recognised.\n\nSupported banks:\n${bankList}\n\nPlease try again.`,
//             );
//             return;
//           }
//           session.p2p.paymentDetails = {
//             bankName: bank.name,
//             accountName,
//             accountNumber,
//             bankCode: bank.code,
//             country: "NG",
//             type: "BANK",
//           };
//           saveSession(phone, session);
//           return await _p2pInitiateTrade(
//             phone,
//             session,
//             sendText,
//             sendImage,
//             api,
//             saveSession,
//           );
//         }

//         if (session.p2p.paymentMethodType === "ALIPAY") {
//           if (session.p2p.alipayStep === "NAME_EMAIL") {
//             const parts = input.split(",").map((s) => s.trim());
//             if (parts.length < 2 || !parts[0] || !parts[1]) {
//               await sendText(
//                 phone,
//                 "❌ Please provide both details separated by a comma.\n" +
//                   "Format: *Account Name, Email*",
//               );
//               return;
//             }
//             session.p2p.alipayAccountName = parts[0];
//             session.p2p.alipayEmail = parts[1];
//             session.p2p.alipayStep = "QR_TEXT";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `✅ Got it!\n\n📸 *Send your Alipay QR barcode image now.*\n\nYou can:\n• Send the barcode as a *photo* directly in this chat\n• Or paste the image *URL*\n• Or type *skip* to continue without one.`,
//             );
//             return;
//           }
//           if (session.p2p.alipayStep === "QR_TEXT") {
//             let qrUrl = "";
//             if (input.trim().toLowerCase() === "skip") {
//               qrUrl = "";
//             } else if (input.trim() === "__IMAGE__" && mediaId) {
//               // User sent a WhatsApp photo — download and upload to Cloudinary
//               await sendText(
//                 phone,
//                 "⏳ Processing your QR image, please wait...",
//               );
//               try {
//                 const { buffer, mimeType } = await downloadMedia(mediaId);
//                 qrUrl = await uploadToStorage(buffer, mimeType);
//                 console.log("[BOT] Alipay QR uploaded to Cloudinary:", qrUrl);
//               } catch (err) {
//                 console.error(
//                   "[BOT] Failed to upload Alipay QR image:",
//                   err?.message || err,
//                 );
//                 await sendText(
//                   phone,
//                   "⚠️ Could not process your QR image. Continuing without it.",
//                 );
//                 qrUrl = "";
//               }
//             } else {
//               // User pasted a direct URL
//               qrUrl = input.trim();
//             }
//             session.p2p.paymentDetails = {
//               alipayAccountName: session.p2p.alipayAccountName,
//               alipayEmail: session.p2p.alipayEmail,
//               alipayQrImage: qrUrl,
//               country: "CN",
//               type: "ALIPAY",
//             };
//             saveSession(phone, session);
//             return await _p2pInitiateTrade(
//               phone,
//               session,
//               sendText,
//               sendImage,
//               api,
//               saveSession,
//             );
//           }
//         }

//         await sendText(
//           phone,
//           "Unexpected state. Returning to menu.\n\n" + MAIN_MENU,
//         );
//         session.state = "MENU";
//         session.p2p = undefined;
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_ACTIVE_TRADE": {
//         const cmd = input.trim().toLowerCase();
//         const ref = session.p2p && session.p2p.tradeReference;
//         const tradeType = (session.p2p && session.p2p.tradeType) || "BUY";

//         // ── OTP input for SELL crypto release ──────────────────────────────
//         if (session.p2p && session.p2p.awaitingOtp) {
//           if (!/^[0-9]{6}$/.test(input.trim())) {
//             await sendText(
//               phone,
//               "❌ Please enter the 6-digit OTP sent to your email.",
//             );
//             return;
//           }
//           await sendText(phone, "⏳ Releasing your crypto...");
//           try {
//             await api.confirmAndReleaseCrypto(session.token, ref, {
//               otpCode: input.trim(),
//             });
//             await sendText(
//               phone,
//               `✅ *Crypto released successfully!*\n\nTrade complete.\nReference: ${ref}\n\nThank you for trading on Finstack!\n\n` +
//                 MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\nPlease check the OTP and try again, or type *dispute* to open a dispute.`,
//             );
//           }
//           return;
//         }

//         // ── Exit commands — let user leave a completed/stuck trade ──────────
//         if (["0", "menu", "done", "back", "exit"].includes(cmd)) {
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           await sendText(phone, `🏠 Returning to main menu.\n\n${MAIN_MENU}`);
//           return;
//         }

//         // ── Trade status ────────────────────────────────────────────────────
//         if (cmd === "status" || cmd === "view") {
//           const FINAL_STATUSES = [
//             "COMPLETED",
//             "CANCELLED",
//             "CANCELLED_REVERSED",
//             "DISPUTED",
//             "EXPIRED",
//           ];
//           let status = "Unknown";
//           try {
//             const resp = await api.getTradeDetails(session.token, ref);
//             const trade = resp.data || resp.trade || resp;
//             function pf(v) {
//               return v.find((x) => x !== undefined && x !== null && x !== "");
//             }
//             status = trade.status || "Unknown";
//             const crypto = (
//               pf([trade.currencyTarget, trade.cryptoType, trade.asset]) ||
//               "Crypto"
//             ).replace("CNGN", "NGN");
//             const amount =
//               pf([
//                 trade.amountCrypto,
//                 trade.amountTarget,
//                 trade.cryptoAmount,
//               ]) || "N/A";
//             const fiatTotal = (
//               Number(
//                 pf([trade.amountFiat, trade.fiatAmount, trade.amountSource]),
//               ) || 0
//             ).toLocaleString();
//             const fiat = (
//               trade.fiat ||
//               trade.fiatCurrency ||
//               trade.currencySource ||
//               "Fiat"
//             ).replace("CNGN", "NGN");
//             await sendText(
//               phone,
//               `📋 *Trade Details*\n\n` +
//                 `Reference: ${ref}\n` +
//                 `Status: *${status}*\n` +
//                 `Crypto: ${amount} ${crypto}\n` +
//                 `Fiat Total: ${fiatTotal} ${fiat}`,
//             );
//           } catch (err) {
//             await sendText(
//               phone,
//               "❌ Could not fetch trade details right now.",
//             );
//           }
//           if (FINAL_STATUSES.includes(status.toUpperCase())) {
//             await sendText(
//               phone,
//               `✅ This trade is *${status}* and no further action is needed.\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } else {
//             await sendText(
//               phone,
//               _p2pTradeMenu(tradeType) +
//                 "\n\n_(Type *0* or *menu* to return to the main menu)_",
//             );
//           }
//           return;
//         }

//         // ── BUY: buyer confirms they have sent payment ──────────────────────
//         if (cmd === "paid" && tradeType === "BUY") {
//           await sendText(phone, "⏳ Confirming your payment...");
//           try {
//             await api.confirmBuyerPayment(session.token, ref);
//             await sendText(
//               phone,
//               `✅ *Payment confirmed!*\n\nThe merchant has been notified.\nReference: ${ref}\n\n` +
//                 `Please wait for the merchant to release your crypto.\n\n` +
//                 `Type *status* to check progress, *dispute* if there is an issue, or *0* to return to the main menu.`,
//             );
//           } catch (err) {
//             await sendText(phone, `❌ ${api.safeApiError(err)}`);
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // ── SELL: user confirms they received fiat, triggers OTP ────────────
//         if (cmd === "received" && tradeType === "SELL") {
//           await sendText(phone, "⏳ Sending OTP to your email...");
//           try {
//             await api.initiateSettlementOTP(session.token, ref);
//             await sendText(
//               phone,
//               `🔐 *Enter OTP to Release Crypto*\n\n` +
//                 `A 6-digit OTP has been sent to your email.\n\n` +
//                 `⚠️ Only proceed if you have confirmed the payment has arrived in your account!\n\n` +
//                 `Please type the 6-digit OTP:`,
//             );
//             session.p2p.awaitingOtp = true;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ Could not send OTP: ${api.safeApiError(err)}`,
//             );
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // ── Cancel trade ────────────────────────────────────────────────────
//         if (cmd === "cancel") {
//           await sendText(phone, "⏳ Cancelling trade...");
//           try {
//             await api.cancelTrade(session.token, ref);
//             await sendText(
//               phone,
//               `✅ Trade cancelled.\nReference: ${ref}\n\n` + MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             const errMsg = api.safeApiError(err);
//             const isFinal =
//               errMsg.toLowerCase().includes("final state") ||
//               errMsg.toLowerCase().includes("completed") ||
//               errMsg.toLowerCase().includes("already");
//             if (isFinal) {
//               await sendText(
//                 phone,
//                 `⚠️ This trade is already in a final state and cannot be cancelled.\n\n` +
//                   `Type *status* to see the current state, or type *0* to return to the main menu.`,
//               );
//             } else {
//               await sendText(phone, `❌ Could not cancel: ${errMsg}`);
//               await sendText(
//                 phone,
//                 _p2pTradeMenu(tradeType) +
//                   "\n\n_(Type *0* or *menu* to return to the main menu)_",
//               );
//             }
//           }
//           return;
//         }

//         // ── Open dispute ────────────────────────────────────────────────────
//         if (cmd === "dispute") {
//           await sendText(phone, "⏳ Opening dispute...");
//           try {
//             const client = require("axios").create({
//               baseURL:
//                 process.env.FINSTACK_API_URL ||
//                 "https://api.usefinstack.co/api",
//               headers: {
//                 Authorization: `Bearer ${session.token}`,
//                 "Content-Type": "application/json",
//               },
//             });
//             await client.post(`/trade/${ref}/dispute`, {
//               reason: "Raised via WhatsApp bot",
//             });
//             await sendText(
//               phone,
//               `✅ *Dispute opened.*\nReference: ${ref}\n\nOur team will review this trade. Keep your payment proof ready.\n\n` +
//                 MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(phone, `❌ ${api.safeApiError(err)}`);
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // Default — show trade menu with exit hint
//         await sendText(
//           phone,
//           _p2pTradeMenu(tradeType) +
//             "\n\n_(Type *0* or *menu* to return to the main menu)_",
//         );
//         return;
//       }

//       // ─── ORDER PAGINATION ──────────────────────────────────────────────────
//       case "ORDER_PAGINATION": {
//         if (input.trim().toLowerCase() === "next") {
//           session.orderPage = (session.orderPage || 1) + 1;
//           saveSession(phone, session);
//           await sendText(phone, "⏳ Fetching more orders...");
//           try {
//             const data = await api.getMyOrders(
//               session.token,
//               session.orderPage,
//               5,
//             );
//             const trades = data.trades || [];
//             const total = data.total || 0;
//             const pageSize = data.pageSize || 5;
//             const totalPages = Math.ceil(total / pageSize) || 1;
//             if (!trades || trades.length === 0) {
//               await sendText(phone, "No more orders.\n\n" + MAIN_MENU);
//               session.state = "MENU";
//               saveSession(phone, session);
//               return;
//             }
//             const lines = trades.map((o, i) => {
//               const s =
//                 o.status === "COMPLETED"
//                   ? "Completed"
//                   : o.status === "PENDING"
//                     ? "Pending"
//                     : o.status === "DISPUTED" || o.status === "DISPUTE_PENDING"
//                       ? "Dispute"
//                       : o.status === "CANCELLED_REVERSED"
//                         ? "Cancelled"
//                         : o.status || "Unknown";
//               return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
//             });
//             let message = `🔄 *My Recent Orders (Page ${session.orderPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//             if (session.orderPage < totalPages)
//               message += "Reply *next* to see more.\n\n";
//             message += MAIN_MENU;
//             await sendText(phone, message);
//             session.state =
//               session.orderPage < totalPages ? "ORDER_PAGINATION" : "MENU";
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             saveSession(phone, session);
//           }
//         } else {
//           session.state = "MENU";
//           saveSession(phone, session);
//           await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
//         }
//         break;
//       }

//       // ─── TRANSACTION PAGINATION ────────────────────────────────────────────
//       case "TXN_PAGINATION": {
//         if (input.trim().toLowerCase() === "next") {
//           session.txnPage = (session.txnPage || 1) + 1;
//           saveSession(phone, session);
//           await sendText(phone, "⏳ Fetching more transactions...");
//           try {
//             const data = await api.getMyTransactions(session.token, {
//               page: session.txnPage,
//               limit: 5,
//             });
//             const txns =
//               data.transactions || (data.data && data.data.transactions);
//             const totalPages = data.totalPages || 1;
//             if (!txns || txns.length === 0) {
//               await sendText(phone, "No more transactions.\n\n" + MAIN_MENU);
//               session.state = "MENU";
//               saveSession(phone, session);
//               return;
//             }
//             const lines = txns.map((t, i) => {
//               const s =
//                 t.status === "COMPLETED"
//                   ? "Completed"
//                   : t.status === "PENDING"
//                     ? "Pending"
//                     : "Failed";
//               return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
//             });
//             let message = `📄 *Recent Transactions (Page ${session.txnPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//             if (session.txnPage < totalPages)
//               message += "Reply *next* to see more.\n\n";
//             message += MAIN_MENU;
//             await sendText(phone, message);
//             session.state =
//               session.txnPage < totalPages ? "TXN_PAGINATION" : "MENU";
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             saveSession(phone, session);
//           }
//         } else {
//           session.state = "MENU";
//           saveSession(phone, session);
//           await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
//         }
//         break;
//       }

//       // ─── DEPOSIT FLOW ──────────────────────────────────────────────────────
//       // NGN → CNGN only. fiatCurrency and stablecoin are pre-set in MENU case 7.
//       case "DEPOSIT_AMOUNT": {
//         const amount = parseFloat(input.replace(/,/g, ""));
//         if (isNaN(amount) || amount <= 0) {
//           await sendText(phone, "⚠️ Please enter a valid amount (e.g. 1000):");
//           return;
//         }
//         session.deposit.amount = amount;
//         saveSession(phone, session);
//         await sendText(phone, "⏳ Initiating deposit...");
//         try {
//           const res = await api.initiateOnramp(session.token, session.deposit);
//           if (res.success && res.data) {
//             const d = res.data;
//             // validUntil may contain nanoseconds: 2026-05-18T13:09:12.861436532Z
//             // JS Date only handles milliseconds, so trim excess digits
//             let expiryDisplay = "N/A";
//             if (d.validUntil) {
//               try {
//                 const isoFixed = d.validUntil.replace(
//                   /(\.\d{3})\d+(Z)/,
//                   "$1$2",
//                 );
//                 const expDate = new Date(isoFixed);
//                 expiryDisplay = expDate.toLocaleString("en-GB", {
//                   day: "2-digit",
//                   month: "short",
//                   year: "numeric",
//                   hour: "2-digit",
//                   minute: "2-digit",
//                   second: "2-digit",
//                   timeZone: "UTC",
//                   timeZoneName: "short",
//                 });
//               } catch (_) {
//                 expiryDisplay =
//                   d.validUntil.replace("T", " ").substring(0, 19) + " UTC";
//               }
//             }
//             const fee = Number(d.amountToTransfer) - amount;
//             const feeNote =
//               fee > 0 ? ` _(includes ${fee} NGN processing fee)_` : "";
//             await sendText(
//               phone,
//               `💵 *Deposit Instructions*\n\n` +
//                 `🏦 Bank: ${d.bankName}\n` +
//                 `📋 Account Number: ${d.accountNumber}\n` +
//                 `👤 Account Name: ${d.accountName}\n` +
//                 `💰 Amount to Transfer: ${Number(d.amountToTransfer).toLocaleString()} ${d.currency}${feeNote}\n` +
//                 `⏳ Expires: ${expiryDisplay}\n\n` +
//                 `⚠️ Transfer the *exact amount* before the account expires.\n\n` +
//                 MAIN_MENU,
//             );
//           } else {
//             await sendText(
//               phone,
//               `❌ ${res.message || "Deposit initiation failed."}\n\n${MAIN_MENU}`,
//             );
//           }
//         } catch (err) {
//           await sendText(phone, `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`);
//         }
//         session.deposit = undefined;
//         session.state = "MENU";
//         saveSession(phone, session);
//         break;
//       }

//       // ─── WITHDRAW FLOW ─────────────────────────────────────────────────────
//       //
//       // State machine:
//       //   WITHDRAW_TYPE
//       //     ├─ fiat  → WITHDRAW_FIAT_AMOUNT → WITHDRAW_FIAT_ACCOUNT
//       //     │          → WITHDRAW_FIAT_BANK → WITHDRAW_OTP (walletCurrency=CNGN)
//       //     └─ crypto → WITHDRAW_CRYPTO_AMOUNT → WITHDRAW_CRYPTO_ADDRESS
//       //                 → WITHDRAW_CRYPTO_NETWORK → WITHDRAW_OTP (walletCurrency=USDC)
//       //
//       //   WITHDRAW_OTP: verifies OTP, calls completeFiatWithdrawal or completeCryptoWithdrawal

//       case "WITHDRAW_TYPE": {
//         const type = input.toLowerCase();
//         if (type === "fiat") {
//           session.state = "WITHDRAW_FIAT_AMOUNT";
//           session.withdraw = { type: "fiat" };
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Enter the *amount* to withdraw in NGN (numbers only, e.g. *5000*):",
//           );
//         } else if (type === "crypto") {
//           session.state = "WITHDRAW_CRYPTO_AMOUNT";
//           session.withdraw = { type: "crypto" };
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Enter the *amount* to withdraw in USDC (numbers only, e.g. *10*):",
//           );
//         } else {
//           await sendText(phone, "Please reply with *fiat* or *crypto*:");
//         }
//         break;
//       }

//       // ── FIAT path ────────────────────────────────────────────────────────────

//       case "WITHDRAW_FIAT_AMOUNT": {
//         const amt = parseFloat(input.trim());
//         if (isNaN(amt) || amt <= 0) {
//           await sendText(phone, "Please enter a valid amount, e.g. *5000*:");
//           return;
//         }
//         session.withdraw.amount = amt;
//         session.withdraw.walletCurrency = "CNGN";
//         session.withdraw.fiatCurrency = "NGN";
//         session.state = "WITHDRAW_FIAT_ACCOUNT";
//         saveSession(phone, session);
//         await sendText(phone, "Enter your *bank account number*:");
//         break;
//       }

//       case "WITHDRAW_FIAT_ACCOUNT": {
//         const acct = input.trim();
//         if (!/^\d{10}$/.test(acct)) {
//           await sendText(
//             phone,
//             "Account number must be exactly 10 digits. Please try again:",
//           );
//           return;
//         }
//         session.withdraw.destinationAccountNumber = acct;
//         session.state = "WITHDRAW_FIAT_BANK";
//         saveSession(phone, session);

//         // Show the supported bank list for convenience
//         const SUPPORTED_BANKS = [
//           { name: "Access Bank", code: "ABNGNGLA" },
//           { name: "Diamond Bank", code: "DBLNNGLA" },
//           { name: "Fidelity Bank", code: "FIDTNGLA" },
//           { name: "FCMB", code: "FCMBNGLA" },
//           { name: "First Bank Of Nigeria", code: "FBNINGLA" },
//           { name: "Guaranty Trust Bank", code: "GTBINGLA" },
//           { name: "Polaris Bank", code: "PRDTNGLA" },
//           { name: "Union Bank", code: "UBNINGLA" },
//           { name: "United Bank for Africa", code: "UNAFNGLA" },
//           { name: "Citibank", code: "CITINGLA" },
//           { name: "Ecobank", code: "ECOCNGLA" },
//           { name: "Heritage Bank", code: "HBCLNGLA" },
//           { name: "Keystone Bank", code: "PLNINGLA" },
//           { name: "Stanbic IBTC", code: "SBICNGLA" },
//           { name: "Standard Chartered", code: "SCBLNGLA" },
//           { name: "Sterling Bank", code: "NAMENGLA" },
//           { name: "Unity Bank", code: "ICITNGLA" },
//           { name: "Suntrust Bank", code: "SUTGNGLA" },
//           { name: "Providus Bank", code: "PROVNGLA" },
//           { name: "Jaiz Bank", code: "JAIZNGLA" },
//           { name: "Zenith Bank", code: "ZEIBNGLA" },
//           { name: "Wema Bank", code: "WEMANGLA" },
//           { name: "Kuda MFB", code: "KUDANGPC" },
//           { name: "OPay", code: "OPAYNGPC" },
//           { name: "PalmPay", code: "PALMNGPC" },
//           { name: "Moniepoint MFB", code: "MONINGPC" },
//           { name: "Safe Haven MFB", code: "SAHVNGPC" },
//         ];
//         // Store list in session so WITHDRAW_FIAT_BANK can look up the code
//         session.withdraw._bankList = SUPPORTED_BANKS;
//         saveSession(phone, session);

//         const bankMenu = SUPPORTED_BANKS.map(
//           (b, i) => `${i + 1}. ${b.name}`,
//         ).join("\n");
//         await sendText(
//           phone,
//           `Enter your *bank name* exactly as shown (or type a number):\n\n${bankMenu}`,
//         );
//         break;
//       }

//       case "WITHDRAW_FIAT_BANK": {
//         const bankList = session.withdraw._bankList || [];
//         const raw = input.trim();
//         let matched = null;

//         // Allow selecting by number
//         const idx = parseInt(raw, 10);
//         if (!isNaN(idx) && idx >= 1 && idx <= bankList.length) {
//           matched = bankList[idx - 1];
//         } else {
//           // Fuzzy name match
//           const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
//           matched = bankList.find(
//             (b) =>
//               norm(b.name).includes(norm(raw)) ||
//               norm(raw).includes(norm(b.name)),
//           );
//         }

//         if (!matched) {
//           await sendText(
//             phone,
//             "Bank not recognised. Please enter the exact name or number from the list:",
//           );
//           return;
//         }

//         session.withdraw.bankName = matched.name;
//         session.withdraw.institutionCode = matched.code;
//         delete session.withdraw._bankList;
//         session.state = "WITHDRAW_FIAT_ACCOUNT_NAME";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Enter the *account holder name* on the account:",
//         );
//         break;
//       }

//       case "WITHDRAW_FIAT_ACCOUNT_NAME": {
//         session.withdraw.accountName = input.trim();

//         // All fiat details collected — initiate withdrawal to trigger OTP
//         await sendText(phone, "⏳ Sending OTP to your email, please wait...");
//         try {
//           await api.initiateWithdrawal(session.token, {
//             walletCurrency: session.withdraw.walletCurrency,
//             amount: session.withdraw.amount,
//           });
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.withdraw = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         session.state = "WITHDRAW_OTP";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `✅ A 6-digit OTP has been sent to your registered email.\n\nPlease enter the OTP to confirm your withdrawal of ₦${session.withdraw.amount.toLocaleString()}:`,
//         );
//         break;
//       }

//       // ── CRYPTO path ─────────────────────────────────────────────────────────

//       case "WITHDRAW_CRYPTO_AMOUNT": {
//         const amt = parseFloat(input.trim());
//         if (isNaN(amt) || amt <= 0) {
//           await sendText(phone, "Please enter a valid amount, e.g. *10*:");
//           return;
//         }
//         session.withdraw.amount = amt;
//         session.withdraw.walletCurrency = "USDC";
//         session.state = "WITHDRAW_CRYPTO_ADDRESS";
//         saveSession(phone, session);
//         await sendText(phone, "Enter the *recipient wallet address*:");
//         break;
//       }

//       case "WITHDRAW_CRYPTO_ADDRESS": {
//         session.withdraw.externalCryptoAddress = input.trim();
//         session.state = "WITHDRAW_CRYPTO_NETWORK";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Enter the *network* (e.g. ERC20, TRC20, BEP20):",
//         );
//         break;
//       }

//       case "WITHDRAW_CRYPTO_NETWORK": {
//         session.withdraw.network = input.trim().toUpperCase();

//         // All crypto details collected — initiate withdrawal to trigger OTP
//         await sendText(phone, "⏳ Sending OTP to your email, please wait...");
//         try {
//           await api.initiateWithdrawal(session.token, {
//             walletCurrency: session.withdraw.walletCurrency,
//             amount: session.withdraw.amount,
//           });
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.withdraw = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         session.state = "WITHDRAW_OTP";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `✅ A 6-digit OTP has been sent to your registered email.\n\nPlease enter the OTP to confirm your withdrawal of ${session.withdraw.amount} USDC to:\n${session.withdraw.externalCryptoAddress}:`,
//         );
//         break;
//       }

//       // ── OTP verification (shared by fiat & crypto) ───────────────────────────

//       case "WITHDRAW_OTP": {
//         const otpCode = input.trim();
//         if (!/^\d{6}$/.test(otpCode)) {
//           await sendText(
//             phone,
//             "Please enter the 6-digit OTP from your email:",
//           );
//           return;
//         }

//         await sendText(phone, "⏳ Verifying OTP and processing withdrawal...");

//         try {
//           const w = session.withdraw;
//           let res;

//           if (w.type === "fiat") {
//             res = await api.completeFiatWithdrawal(session.token, {
//               walletCurrency: w.walletCurrency,
//               fiatCurrency: w.fiatCurrency,
//               amount: w.amount,
//               otpCode,
//               destinationAccountNumber: w.destinationAccountNumber,
//               institutionCode: w.institutionCode,
//               accountName: w.accountName,
//             });
//           } else {
//             res = await api.completeCryptoWithdrawal(session.token, {
//               walletCurrency: w.walletCurrency,
//               amount: w.amount,
//               otpCode,
//               externalCryptoAddress: w.externalCryptoAddress,
//             });
//           }

//           const ref = res.reference || res.data?.reference || "-";
//           const symbol = w.type === "fiat" ? "₦" : "";
//           const unit = w.type === "fiat" ? " NGN" : " USDC";
//           await sendText(
//             phone,
//             `✅ *Withdrawal Successful!*\n\nAmount: ${symbol}${Number(w.amount).toLocaleString()}${unit}\nRef: ${ref}\n\nYour funds are on their way. ✨\n\n${MAIN_MENU}`,
//           );
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Withdrawal failed: ${api.safeApiError(err)}\n\nPlease try again or return to menu.\n\n${MAIN_MENU}`,
//           );
//         }

//         session.state = "MENU";
//         session.withdraw = undefined;
//         saveSession(phone, session);
//         break;
//       }

//       // ─── KYC FLOW ──────────────────────────────────────────────────────────
//       case "KYC_FIRSTNAME": {
//         session.kyc = session.kyc || {};
//         session.kyc.firstname = input;
//         session.state = "KYC_LASTNAME";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *last name*?");
//         break;
//       }

//       case "KYC_LASTNAME": {
//         session.kyc.lastname = input;
//         session.state = "KYC_GENDER";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *gender*? (MALE/FEMALE)");
//         break;
//       }

//       case "KYC_GENDER": {
//         const gender = input.trim().toUpperCase();
//         if (gender !== "MALE" && gender !== "FEMALE") {
//           await sendText(phone, "Please reply MALE or FEMALE.");
//           return;
//         }
//         session.kyc.gender = gender;
//         session.state = "KYC_DOB";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *date of birth*? (YYYY-MM-DD)");
//         break;
//       }

//       case "KYC_DOB": {
//         if (!/^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
//           await sendText(phone, "Enter date in YYYY-MM-DD format:");
//           return;
//         }
//         session.kyc.dob = input.trim();
//         session.state = "KYC_PHONE";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *phone number*?");
//         break;
//       }

//       case "KYC_PHONE": {
//         session.kyc.phone_number = input;
//         session.state = "KYC_ADDRESS";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *residential address*?");
//         break;
//       }

//       case "KYC_ADDRESS": {
//         session.kyc.address = input;
//         session.state = "KYC_STATE";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *state*?");
//         break;
//       }

//       case "KYC_STATE": {
//         session.kyc.state = input;
//         session.state = "KYC_CITY";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *city*?");
//         break;
//       }

//       case "KYC_CITY": {
//         session.kyc.city = input;
//         session.state = "KYC_COUNTRY";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *country* of residence?");
//         break;
//       }

//       case "KYC_COUNTRY": {
//         session.kyc.country = input;
//         if (input.trim().toLowerCase() === "nigeria") {
//           session.state = "KYC_BVN";
//           saveSession(phone, session);
//           await sendText(phone, "Enter your *BVN*:");
//         } else {
//           session.state = "KYC_ID_TYPE";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "What is your *ID type*? (e.g., National ID, Passport)",
//           );
//         }
//         break;
//       }

//       case "KYC_BVN": {
//         session.kyc.bvn = input;
//         session.state = "KYC_NIN";
//         saveSession(phone, session);
//         await sendText(phone, "Enter your *NIN*:");
//         break;
//       }

//       case "KYC_NIN": {
//         session.kyc.nin_number = input;
//         session.state = "KYC_ID_TYPE";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "What is your *ID type*? (e.g., National ID, Passport)",
//         );
//         break;
//       }

//       case "KYC_ID_TYPE": {
//         session.kyc.id_type = input;
//         session.state = "KYC_ID_NUMBER";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *ID number*?");
//         break;
//       }

//       case "KYC_ID_NUMBER": {
//         session.kyc.id_number = input;
//         session.state = "KYC_ID_EXPIRY";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "What is your *ID expiry date*? (YYYY-MM-DD or type *none*)",
//         );
//         break;
//       }

//       case "KYC_ID_EXPIRY": {
//         session.kyc.id_expiry =
//           input.trim().toLowerCase() === "none" ? "" : input.trim();
//         await sendText(phone, "⏳ Submitting KYC...");
//         try {
//           await api.submitKyc(session.token, session.kyc);
//           session.state = "MENU";
//           session.kyc = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ KYC submitted and under review.\n\n${MAIN_MENU}`,
//           );
//         } catch (err) {
//           session.state = "MENU";
//           session.kyc = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ KYC failed: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//         }
//         break;
//       }

//       // ─── DEFAULT ───────────────────────────────────────────────────────────
//       default: {
//         clearSession(phone);
//         await sendText(phone, WELCOME_SCREEN);
//       }
//     }
//   } catch (err) {
//     console.error("[BOT] Unhandled error in state:", session.state);
//     console.error(
//       "[BOT] Error details:",
//       err?.response?.data || err?.message || err,
//     );
//     console.error("[BOT] Stack:", err?.stack);
//     await sendText(
//       phone,
//       `❌ Something went wrong (state: ${session.state}). Please try again.\n\n${MAIN_MENU}`,
//     );
//     session.state = "MENU";
//     saveSession(phone, session);
//   }
// }

// module.exports = { handleIncoming };

// const { getSession, saveSession, clearSession } = require("./session");
// const {
//   sendText,
//   sendImage,
//   downloadMedia,
//   uploadToStorage,
// } = require("./whatsapp");
// const api = require("./finstackApi");

// const WELCOME_SCREEN = `Welcome to *Finstack Bot*!

// Please choose an option:

// 1️⃣  Login — I already have an account
// 2️⃣  Register — Create a new account`;

// const MAIN_MENU = `*Finstack Bot Menu*

// Please reply with a number:

// 1️⃣  Check Balances
// 2️⃣  Recent Transactions
// 3️⃣  My Orders (Trades)
// 4️⃣  P2P Marketplace
// 5️⃣  My Profile
// 6️⃣  KYC Verification
// 7️⃣  Deposit
// 8️⃣  Withdraw

// 0️⃣  Logout`;

// function formatDate(iso) {
//   return new Date(iso).toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatAmount(n, currency = "") {
//   const formatted = Number(n).toLocaleString("en-US", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 6,
//   });
//   return currency ? `${currency} ${formatted}` : formatted;
// }

// function formatAd(ad, i) {
//   const seller = ad.userId
//     ? `${ad.userId.firstName || ""} ${ad.userId.lastName || ""}`.trim()
//     : "Merchant";
//   return (
//     `${i + 1}. *${ad.type}* ${ad.asset}/${ad.fiat}\n` +
//     `   Rate: ${formatAmount(ad.price)} ${ad.fiat}\n` +
//     `   Limits: ${formatAmount(ad.minLimit)} – ${formatAmount(ad.maxLimit)} ${ad.fiat}\n` +
//     `   Available: ${formatAmount(ad.availableAmount)} ${ad.asset}\n` +
//     `   Seller: ${seller}\n` +
//     `   Payment: ${(ad.paymentMethods || []).join(", ")}\n` +
//     `   Note: ${ad.instructions || "-"}`
//   );
// }

// function formatTradeStatus(trade) {
//   const ref = trade.reference || "N/A";
//   const status = trade.status || "Unknown";
//   const side = trade.side || trade.type || "TRADE";
//   const fiat = trade.currencySource || trade.fiat || "Fiat";
//   const crypto = trade.currencyTarget || trade.asset || "Crypto";
//   const amountFiat = formatAmount(trade.amountFiat || trade.amountSource || 0);
//   const amountCrypto = formatAmount(
//     trade.amountCrypto || trade.amountTarget || 0,
//   );

//   let paymentInfo = "";
//   if (trade.paymentDetails) {
//     const pd = trade.paymentDetails;
//     if (pd.type === "ALIPAY") {
//       paymentInfo = `\nAlipay Name: ${pd.alipayAccountName || "-"}\nAlipay Email: ${pd.alipayEmail || "-"}`;
//     } else {
//       paymentInfo = `\nBank: ${pd.bankName || "-"}\nAccount Name: ${pd.accountName || "-"}\nAccount Number: ${pd.accountNumber || "-"}`;
//     }
//   }

//   return (
//     `🔄 *Trade Details*\n\n` +
//     `Ref: ${ref}\n` +
//     `Status: ${status}\n` +
//     `Type: ${side} ${crypto}\n` +
//     `Amount: ${amountFiat} ${fiat} / ${amountCrypto} ${crypto}` +
//     paymentInfo
//   );
// }

// // ─── P2P HELPERS ───────────────────────────────────────────────────────────────

// /**
//  * Returns the trade action menu text appropriate for the user's role (BUY/SELL).
//  */
// function _p2pTradeMenu(tradeType) {
//   if ((tradeType || "").toUpperCase() === "SELL") {
//     return (
//       `📋 *Trade Actions (SELL)*\n\n` +
//       `• Type *received* — once you have received the fiat payment\n` +
//       `• Type *status* — check the current trade status\n` +
//       `• Type *dispute* — raise a dispute with the merchant\n` +
//       `• Type *cancel* — cancel this trade\n` +
//       `• Type *0* — return to main menu`
//     );
//   }
//   // BUY (default)
//   return (
//     `📋 *Trade Actions (BUY)*\n\n` +
//     `• Type *paid* — once you have sent the payment to the merchant\n` +
//     `• Type *status* — check the current trade status\n` +
//     `• Type *dispute* — raise a dispute with the merchant\n` +
//     `• Type *cancel* — cancel this trade\n` +
//     `• Type *0* — return to main menu`
//   );
// }

// /**
//  * Calls the API to initiate a P2P trade, handles the response (including
//  * Alipay QR delivery), and moves the session to P2P_ACTIVE_TRADE.
//  */
// async function _p2pInitiateTrade(
//   phone,
//   session,
//   sendText,
//   sendImage,
//   api,
//   saveSession,
// ) {
//   const p2p = session.p2p;
//   const adId = p2p.selectedAd._id || p2p.selectedAd.id;
//   const amountSource = p2p.amountSource;
//   const tradeType = (p2p.tradeType || "BUY").toUpperCase();

//   const extra = {};
//   if (tradeType === "SELL" && p2p.paymentDetails) {
//     extra.paymentDetails = p2p.paymentDetails;
//   }

//   await sendText(phone, "⏳ Initiating trade, please wait...");

//   let trade;
//   try {
//     const res = await api.initiateTrade(
//       session.token,
//       adId,
//       amountSource,
//       extra,
//     );
//     // API may return { trade: {...} } or { data: {...} } or the object directly
//     trade = res.trade || res.data || res;
//   } catch (err) {
//     await sendText(
//       phone,
//       `❌ Could not initiate trade: ${api.safeApiError(err)}\n\nPlease try again or choose a different ad.`,
//     );
//     session.state = "P2P_SELECT_AD";
//     saveSession(phone, session);
//     return;
//   }

//   const ref = trade.reference || trade.tradeReference || trade._id || "N/A";
//   session.p2p.tradeReference = ref;
//   session.p2p.tradeType = tradeType;
//   session.state = "P2P_ACTIVE_TRADE";
//   saveSession(phone, session);

//   // ── Build confirmation message ──────────────────────────────────────────────
//   function pf(v) {
//     return v.find((x) => x !== undefined && x !== null && x !== "");
//   }
//   const cryptoAmt =
//     pf([trade.amountCrypto, trade.amountTarget, trade.cryptoAmount]) || "N/A";
//   const fiatAmt = Number(
//     pf([trade.amountFiat, trade.amountSource, trade.fiatAmount]) || 0,
//   ).toLocaleString();
//   const cryptoLabel = (
//     pf([trade.currencyTarget, trade.cryptoType, trade.asset]) || "Crypto"
//   ).replace("CNGN", "NGN");
//   const fiatLabel = (
//     trade.currencySource ||
//     trade.fiatCurrency ||
//     trade.fiat ||
//     "Fiat"
//   ).replace("CNGN", "NGN");

//   let confirmMsg =
//     `✅ *Trade Initiated!*\n\n` +
//     `Reference: *${ref}*\n` +
//     `Type: ${tradeType} ${cryptoLabel}\n` +
//     `Crypto: ${cryptoAmt} ${cryptoLabel}\n` +
//     `Fiat: ${fiatAmt} ${fiatLabel}\n\n`;

//   // ── Payment instructions ────────────────────────────────────────────────────
//   if (tradeType === "BUY") {
//     // Merchant's payment details may come back on the trade object
//     const pd = trade.paymentDetails || trade.merchantPaymentDetails;
//     if (pd) {
//       if (pd.type === "ALIPAY") {
//         confirmMsg +=
//           `💳 *Merchant Alipay Details*\n` +
//           `Name: ${pd.alipayAccountName || "-"}\n` +
//           `Email: ${pd.alipayEmail || "-"}\n\n`;
//         // Send QR image if available
//         if (
//           pd.alipayQrImage &&
//           !pd.alipayQrImage.startsWith("whatsapp-media:")
//         ) {
//           await sendText(phone, confirmMsg);
//           await sendImage(phone, pd.alipayQrImage, "Merchant Alipay QR Code");
//           confirmMsg = "";
//         }
//       } else {
//         confirmMsg +=
//           `🏦 *Merchant Bank Details*\n` +
//           `Bank: ${pd.bankName || "-"}\n` +
//           `Account Name: ${pd.accountName || "-"}\n` +
//           `Account Number: ${pd.accountNumber || "-"}\n\n`;
//       }
//     }
//     confirmMsg += `Please send the payment to the merchant and then type *paid* to confirm.\n\n`;
//   } else {
//     // SELL — user waits for buyer to pay
//     confirmMsg += `⏳ Waiting for the buyer to send the payment.\nType *received* once the fiat arrives in your account.\n\n`;
//   }

//   confirmMsg += _p2pTradeMenu(tradeType);
//   await sendText(phone, confirmMsg);
// }

// // ───────────────────────────────────────────────────────────────────────────────

// async function handleIncoming(phone, text, mediaId = null) {
//   console.log(`[BOT] Received from ${phone}: "${text}"`);
//   const input = text.trim();
//   const session = getSession(phone);

//   try {
//     switch (session.state) {
//       // ─── WELCOME SCREEN ────────────────────────────────────────────────────
//       case "AWAIT_LOGIN_EMAIL": {
//         if (input === "1") {
//           session.state = "AWAIT_LOGIN_EMAIL_INPUT";
//           saveSession(phone, session);
//           await sendText(phone, "Please enter your registered email address:");
//           return;
//         }
//         if (input === "2") {
//           session.state = "REGISTER_FIRSTNAME";
//           session.reg = {};
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Let's create your account! What is your *first name*?",
//           );
//           return;
//         }
//         await sendText(
//           phone,
//           "Please reply with *1* to Login or *2* to Register.\n\n" +
//             WELCOME_SCREEN,
//         );
//         return;
//       }

//       // ─── LOGIN: COLLECT EMAIL ──────────────────────────────────────────────
//       case "AWAIT_LOGIN_EMAIL_INPUT": {
//         if (!input.includes("@")) {
//           await sendText(phone, "⚠️ Please enter a valid email address:");
//           return;
//         }
//         session.tempEmail = input.toLowerCase();
//         session.state = "AWAIT_LOGIN_PASSWORD";
//         saveSession(phone, session);
//         await sendText(phone, "Please enter your password:");
//         return;
//       }

//       // ─── LOGIN: COLLECT PASSWORD ───────────────────────────────────────────
//       case "AWAIT_LOGIN_PASSWORD": {
//         if (!session.tempEmail) {
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Session expired. Let's start over:\n\n" + WELCOME_SCREEN,
//           );
//           return;
//         }
//         await sendText(phone, "⏳ Logging you in...");
//         try {
//           const loginRes = await api.login(session.tempEmail, input);
//           session.token = loginRes.token;
//           session.state = "MENU";
//           session.tempEmail = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ Login successful! Welcome back, *${loginRes.firstName}*!\n\n` +
//               MAIN_MENU,
//           );
//         } catch (err) {
//           const errMsg = api.safeApiError(err);
//           if (errMsg.toLowerCase().includes("not verified")) {
//             session.unverifiedEmail = session.tempEmail;
//             session.tempEmail = undefined;
//             session.state = "AWAIT_VERIFY_RESEND";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `⚠️ Your email is not verified.\n\nReply *resend* to resend the verification email, or *back* to return to the welcome screen.`,
//             );
//             return;
//           }
//           session.tempEmail = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ Login failed: ${errMsg}\n\nPlease try again:\n\n` +
//               WELCOME_SCREEN,
//           );
//         }
//         return;
//       }

//       // ─── RESEND VERIFICATION ───────────────────────────────────────────────
//       case "AWAIT_VERIFY_RESEND": {
//         if (input.toLowerCase() === "resend") {
//           try {
//             await api.resendVerification(session.unverifiedEmail);
//             await sendText(
//               phone,
//               `✅ Verification email resent to *${session.unverifiedEmail}*.\n\nCheck your inbox, click the link, then come back and log in.\n\n` +
//                 WELCOME_SCREEN,
//             );
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ Could not resend: ${api.safeApiError(err)}\n\n` +
//                 WELCOME_SCREEN,
//             );
//           }
//         } else {
//           await sendText(phone, WELCOME_SCREEN);
//         }
//         session.unverifiedEmail = undefined;
//         session.state = "AWAIT_LOGIN_EMAIL";
//         saveSession(phone, session);
//         return;
//       }

//       // ─── REGISTRATION FLOW ─────────────────────────────────────────────────
//       case "REGISTER_FIRSTNAME": {
//         if (!input || input.length < 2) {
//           await sendText(phone, "Please enter a valid first name:");
//           return;
//         }
//         session.reg.firstName = input;
//         session.state = "REGISTER_LASTNAME";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *last name*?");
//         return;
//       }

//       case "REGISTER_LASTNAME": {
//         if (!input || input.length < 2) {
//           await sendText(phone, "Please enter a valid last name:");
//           return;
//         }
//         session.reg.lastName = input;
//         session.state = "REGISTER_EMAIL";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *email address*?");
//         return;
//       }

//       case "REGISTER_EMAIL": {
//         if (!input.includes("@")) {
//           await sendText(phone, "⚠️ Please enter a valid email address:");
//           return;
//         }
//         session.reg.email = input.toLowerCase();
//         session.state = "REGISTER_PASSWORD";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Create a *password*:\n\n_(Min 8 characters, uppercase, lowercase, number, special character)_",
//         );
//         return;
//       }

//       case "REGISTER_PASSWORD": {
//         if (input.length < 8) {
//           await sendText(phone, "⚠️ Password must be at least 8 characters:");
//           return;
//         }
//         session.reg.password = input;
//         session.state = "REGISTER_CONFIRM_PASSWORD";
//         saveSession(phone, session);
//         await sendText(phone, "Please *confirm your password*:");
//         return;
//       }

//       case "REGISTER_CONFIRM_PASSWORD": {
//         if (input !== session.reg.password) {
//           await sendText(
//             phone,
//             "⚠️ Passwords do not match. Enter your password again:",
//           );
//           session.state = "REGISTER_PASSWORD";
//           saveSession(phone, session);
//           return;
//         }
//         await sendText(phone, "⏳ Creating your account...");
//         try {
//           await api.register(session.reg);
//           const regEmail = session.reg.email;
//           const regName = session.reg.firstName;
//           session.reg = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ Account created for *${regName}*! 🎉\n\n📧 Verification email sent to *${regEmail}*.\n\nClick the link to verify, then come back and login.\n\n` +
//               WELCOME_SCREEN,
//           );
//         } catch (err) {
//           session.reg = undefined;
//           session.state = "AWAIT_LOGIN_EMAIL";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ Registration failed: ${api.safeApiError(err)}\n\n` +
//               WELCOME_SCREEN,
//           );
//         }
//         return;
//       }

//       // ─── MAIN MENU ─────────────────────────────────────────────────────────
//       case "MENU": {
//         if (!session.token) {
//           clearSession(phone);
//           await sendText(
//             phone,
//             "Your session has expired.\n\n" + WELCOME_SCREEN,
//           );
//           return;
//         }

//         switch (input) {
//           case "1": {
//             await sendText(phone, "⏳ Fetching your balances...");
//             try {
//               const balances = await api.getDashboardBalances(session.token);
//               const balanceList = balances.data;
//               if (!balanceList || balanceList.length === 0) {
//                 await sendText(
//                   phone,
//                   "💰 No wallet balances found.\n\n" + MAIN_MENU,
//                 );
//                 return;
//               }
//               const lines = balanceList.map((b) =>
//                 b.error
//                   ? `• ${b.currency}: Unavailable`
//                   : `• *${b.currency}*: ${formatAmount(b.balance.total)}`,
//               );
//               await sendText(
//                 phone,
//                 `💰 *Your Wallet Balances*\n\n${lines.join("\n")}\n\n${MAIN_MENU}`,
//               );
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "2": {
//             session.txnPage = 1;
//             saveSession(phone, session);
//             await sendText(phone, "⏳ Fetching your recent transactions...");
//             try {
//               const data = await api.getMyTransactions(session.token, {
//                 page: 1,
//                 limit: 5,
//               });
//               const txns =
//                 data.transactions || (data.data && data.data.transactions);
//               const totalPages = data.totalPages || 1;
//               if (!txns || txns.length === 0) {
//                 await sendText(
//                   phone,
//                   "📄 No transactions found yet.\n\n" + MAIN_MENU,
//                 );
//                 return;
//               }
//               const lines = txns.map((t, i) => {
//                 const s =
//                   t.status === "COMPLETED"
//                     ? "Completed"
//                     : t.status === "PENDING"
//                       ? "Pending"
//                       : "Failed";
//                 return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
//               });
//               let message = `📄 *Recent Transactions (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//               if (totalPages > 1) message += "Reply *next* to see more.\n\n";
//               message += MAIN_MENU;
//               await sendText(phone, message);
//               session.state = totalPages > 1 ? "TXN_PAGINATION" : "MENU";
//               session.txnTotalPages = totalPages;
//               saveSession(phone, session);
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "3": {
//             session.orderPage = 1;
//             saveSession(phone, session);
//             await sendText(phone, "⏳ Fetching your orders...");
//             try {
//               const data = await api.getMyOrders(session.token, 1, 5);
//               const trades = data.trades || [];
//               const total = data.total || 0;
//               const pageSize = data.pageSize || 5;
//               const totalPages = Math.ceil(total / pageSize) || 1;
//               if (!trades || trades.length === 0) {
//                 await sendText(phone, "🔄 You have no orders.\n\n" + MAIN_MENU);
//                 return;
//               }
//               const lines = trades.map((o, i) => {
//                 const s =
//                   o.status === "COMPLETED"
//                     ? "Completed"
//                     : o.status === "PENDING"
//                       ? "Pending"
//                       : o.status === "DISPUTED" ||
//                           o.status === "DISPUTE_PENDING"
//                         ? "Dispute"
//                         : o.status === "CANCELLED_REVERSED"
//                           ? "Cancelled"
//                           : o.status || "Unknown";
//                 return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
//               });
//               let message = `🔄 *My Recent Orders (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//               if (totalPages > 1)
//                 message += "Reply *next* to see more orders.\n\n";
//               message += MAIN_MENU;
//               await sendText(phone, message);
//               session.state = totalPages > 1 ? "ORDER_PAGINATION" : "MENU";
//               session.orderTotalPages = totalPages;
//               saveSession(phone, session);
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "4": {
//             // ── P2P: Step 1 — show pair selector ─────────────────────────────
//             const P2P_PAIRS = [
//               "USDC → NGN",
//               "GHS → USDC",
//               "GHS → NGN",
//               "XAF → USDC",
//               "XAF → NGN",
//               "XOF → USDC",
//               "XOF → NGN",
//               "RMB → USDC",
//               "RMB → NGN",
//             ];
//             session.p2p = { pairs: P2P_PAIRS };
//             session.state = "P2P_SELECT_PAIR";
//             saveSession(phone, session);
//             let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
//             P2P_PAIRS.forEach((p, i) => {
//               pairMsg += `${i + 1}. ${p}\n`;
//             });
//             pairMsg +=
//               "\nReply with a number (1–9), or *0* to go back to the main menu.";
//             await sendText(phone, pairMsg);
//             break;
//           }

//           case "5": {
//             await sendText(phone, "⏳ Fetching your profile...");
//             try {
//               const profileRes = await api.getProfile(session.token);
//               const profile =
//                 profileRes && profileRes.data ? profileRes.data : profileRes;
//               await sendText(
//                 phone,
//                 `👤 *My Profile*\n\nName: ${profile.firstName} ${profile.lastName}\nEmail: ${profile.email}\nKYC Status: ${profile.kycStatus || "Not submitted"}\n\n${MAIN_MENU}`,
//               );
//             } catch (err) {
//               await sendText(
//                 phone,
//                 `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//               );
//             }
//             break;
//           }

//           case "6": {
//             await sendText(
//               phone,
//               "🔗 To complete your KYC verification, please visit our website:\n\nhttps://www.usefinstack.co/dashboard/settings\n\nIf you are asked to log in, please do so. After login, click ‘Settings’ to complete your KYC. Once completed, return here to continue using the bot.",
//             );
//             break;
//           }

//           case "7": {
//             // Deposit is NGN → CNGN only via bank transfer
//             session.state = "DEPOSIT_AMOUNT";
//             session.deposit = { fiatCurrency: "NGN", stablecoin: "CNGN" };
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `💵 *Deposit NGN → CNGN*

// How much NGN do you want to deposit?
// _(e.g. 1000)_`,
//             );
//             break;
//           }

//           case "8": {
//             session.state = "WITHDRAW_TYPE";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               "� Reply with *fiat* for bank withdrawal or *crypto* for crypto withdrawal:",
//             );
//             break;
//           }

//           case "0": {
//             clearSession(phone);
//             await sendText(
//               phone,
//               "👋 Logged out successfully.\n\n" + WELCOME_SCREEN,
//             );
//             break;
//           }

//           default: {
//             await sendText(phone, `⚠️ Invalid option.\n\n${MAIN_MENU}`);
//           }
//         }
//         break;
//       }

//       // ─── ADS PAGINATION: redirect legacy state into new P2P flow ──────────
//       case "ADS_PAGINATION": {
//         // Old state — redirect to new P2P entry
//         session.state = "MENU";
//         session.adsAll = undefined;
//         session.adsPage = undefined;
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `Please reply with *4* to open the P2P Marketplace.\n\n${MAIN_MENU}`,
//         );
//         return;
//       }

//       // ─────────────────────────────────────────────────────────────────────────
//       // P2P MARKETPLACE FLOW (mirrors Telegram bot)
//       //
//       // States:
//       //   P2P_SELECT_PAIR     — pick currency pair from numbered list
//       //   P2P_SELECT_TYPE     — BUY or SELL
//       //   P2P_SELECT_AD       — browse + paginate filtered ads, pick one
//       //   P2P_CONFIRM_AD      — review selected ad, type "confirm"
//       //   P2P_ENTER_AMOUNT    — enter fiat amount (validated against min/max)
//       //   P2P_PAYMENT_METHOD  — SELL only: bank or Alipay
//       //   P2P_PAYMENT_DETAILS — SELL only: collect bank or Alipay details
//       //   P2P_ACTIVE_TRADE    — trade management: paid/received/status/cancel/dispute + OTP
//       // ─────────────────────────────────────────────────────────────────────────

//       case "P2P_SELECT_PAIR": {
//         const P2P_PAIRS = [
//           "USDC → NGN",
//           "GHS → USDC",
//           "GHS → NGN",
//           "XAF → USDC",
//           "XAF → NGN",
//           "XOF → USDC",
//           "XOF → NGN",
//           "RMB → USDC",
//           "RMB → NGN",
//         ];

//         if (input === "0") {
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           await sendText(phone, MAIN_MENU);
//           return;
//         }
//         const pairIdx = parseInt(input, 10) - 1;
//         if (isNaN(pairIdx) || pairIdx < 0 || pairIdx >= P2P_PAIRS.length) {
//           await sendText(
//             phone,
//             `⚠️ Please reply with a number between 1 and ${P2P_PAIRS.length}, or *0* to go back.`,
//           );
//           return;
//         }
//         const selectedPair = P2P_PAIRS[pairIdx];
//         const [pFrom, pTo] = selectedPair.split("→").map((s) => s.trim());
//         session.p2p.selectedPair = selectedPair;
//         session.p2p.pairFrom = pFrom;
//         session.p2p.pairTo = pTo;
//         session.state = "P2P_SELECT_TYPE";
//         saveSession(phone, session);
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         await sendText(
//           phone,
//           `💱 *${dFrom} → ${dTo}*\n\n` +
//             `What do you want to do?\n\n` +
//             `1️⃣  BUY ${dTo} (pay with ${dFrom})\n` +
//             `2️⃣  SELL ${dTo} (receive ${dFrom})\n\n` +
//             `Reply *1* or *2*, or *0* to go back.`,
//         );
//         return;
//       }

//       case "P2P_SELECT_TYPE": {
//         if (input === "0") {
//           session.state = "P2P_SELECT_PAIR";
//           saveSession(phone, session);
//           const P2P_PAIRS = [
//             "USDC → NGN",
//             "GHS → USDC",
//             "GHS → NGN",
//             "XAF → USDC",
//             "XAF → NGN",
//             "XOF → USDC",
//             "XOF → NGN",
//             "RMB → USDC",
//             "RMB → NGN",
//           ];
//           let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
//           P2P_PAIRS.forEach((p, i) => {
//             pairMsg += `${i + 1}. ${p}\n`;
//           });
//           pairMsg +=
//             "\nReply with a number (1–9), or *0* to go back to the main menu.";
//           await sendText(phone, pairMsg);
//           return;
//         }
//         if (input !== "1" && input !== "2") {
//           await sendText(
//             phone,
//             "Please reply *1* to BUY or *2* to SELL, or *0* to go back.",
//           );
//           return;
//         }
//         const userIntent = input === "1" ? "BUY" : "SELL";
//         // If user BUYs → show SELL ads from merchants; if user SELLs → show BUY ads
//         const adTypeToShow = userIntent === "BUY" ? "SELL" : "BUY";
//         session.p2p.userIntent = userIntent;
//         session.p2p.adTypeToShow = adTypeToShow;
//         saveSession(phone, session);

//         await sendText(phone, "🔄 Loading available ads...");

//         // pairFrom = the fiat currency (XAF, GHS, RMB, XOF, GHS, USDC)
//         // pairTo   = the asset/crypto (CNGN, USDC)
//         // Backend stores: asset=CNGN/USDC, fiat=XAF/GHS/etc
//         // NGN is stored as CNGN in the backend
//         const pFrom = session.p2p.pairFrom; // e.g. "XAF"
//         const pTo = session.p2p.pairTo; // e.g. "NGN"
//         function toBackend(c) {
//           return c === "NGN" ? "CNGN" : c;
//         }
//         const backendAsset = toBackend(pTo); // CNGN
//         const backendFiat = toBackend(pFrom); // XAF

//         let ads = [];
//         try {
//           const response = await api.getMarketplaceAds({
//             asset: backendAsset,
//             fiat: backendFiat,
//             type: adTypeToShow,
//             limit: 100,
//             page: 1,
//           });
//           const rawAds = Array.isArray(response)
//             ? response
//             : Array.isArray(response?.data)
//               ? response.data
//               : Array.isArray(response?.data?.data)
//                 ? response.data.data
//                 : Array.isArray(response?.ads)
//                   ? response.ads
//                   : Array.isArray(response?.results)
//                     ? response.results
//                     : [];

//           // Client-side filter: API may return unfiltered results, so enforce match here
//           ads = rawAds.filter((ad) => {
//             const adAsset = (ad.asset || "").toUpperCase();
//             const adFiat = (ad.fiat || "").toUpperCase();
//             const adType = (ad.type || "").toUpperCase();
//             return (
//               adAsset === backendAsset.toUpperCase() &&
//               adFiat === backendFiat.toUpperCase() &&
//               adType === adTypeToShow.toUpperCase()
//             );
//           });

//           console.log(
//             `[P2P] Pair ${pFrom}→${pTo} | adType=${adTypeToShow} | raw=${rawAds.length} | filtered=${ads.length}`,
//           );
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not load ads: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;

//         if (!ads || ads.length === 0) {
//           await sendText(
//             phone,
//             `😕 No ${userIntent} ads available for ${dFrom} → ${dTo} right now.\n\n` +
//               `Reply *0* to go back.`,
//           );
//           session.state = "P2P_SELECT_TYPE";
//           saveSession(phone, session);
//           return;
//         }

//         session.p2p.filteredAds = ads;
//         session.p2p.adsPage = 1;
//         saveSession(phone, session);

//         const PAGE_SIZE = 5;
//         const totalPages = Math.ceil(ads.length / PAGE_SIZE);
//         const pageAds = ads.slice(0, PAGE_SIZE);

//         // ad.price always = "how much fiat (dFrom) per 1 asset unit (dTo/CNGN)"
//         // So correct display is always: "1 {dTo} = {price} {dFrom}"
//         function p2pFmt(ad, globalIdx) {
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//           const rl =
//             rv && isFinite(Number(rv)) && Number(rv) > 0
//               ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//               : "Rate: N/A";
//           const minA =
//             pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//           const maxA =
//             pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//           const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//           const mer =
//             (typeof uo === "object"
//               ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                 uo.username
//               : null) || "Merchant";
//           const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
//           const payType =
//             (ad.paymentMethods || []).join(", ") ||
//             ad.paymentDetails?.type ||
//             "—";
//           return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
//         }

//         const lines = pageAds.map((ad, i) => p2pFmt(ad, i));
//         let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
//         msg += lines.join("\n\n");
//         msg += `\n\nReply with the *ad number* to select it.`;
//         if (totalPages > 1) msg += " Reply *next* for more ads.";
//         msg += " Reply *0* to go back.";
//         await sendText(phone, msg);
//         session.state = "P2P_SELECT_AD";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_SELECT_AD": {
//         const t = input.trim().toLowerCase();
//         const filteredAds = session.p2p.filteredAds || [];
//         const PAGE_SIZE = 5;
//         const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
//         const pFrom = session.p2p.pairFrom;
//         const pTo = session.p2p.pairTo;
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         const userIntent = session.p2p.userIntent;

//         function p2pFmt2(ad, globalIdx) {
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//           const rl =
//             rv && isFinite(Number(rv)) && Number(rv) > 0
//               ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//               : "Rate: N/A";
//           const minA =
//             pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//           const maxA =
//             pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//           const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//           const mer =
//             (typeof uo === "object"
//               ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                 uo.username
//               : null) || "Merchant";
//           const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
//           const payType =
//             (ad.paymentMethods || []).join(", ") ||
//             ad.paymentDetails?.type ||
//             "—";
//           return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
//         }

//         if (t === "0") {
//           session.state = "P2P_SELECT_TYPE";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `What do you want to do?\n\n1️⃣  BUY ${dTo}\n2️⃣  SELL ${dTo}\n\nReply *1* or *2*, or *0* to go back.`,
//           );
//           return;
//         }

//         if (t === "next") {
//           const newPage = Math.min((session.p2p.adsPage || 1) + 1, totalPages);
//           session.p2p.adsPage = newPage;
//           saveSession(phone, session);
//           const start = (newPage - 1) * PAGE_SIZE;
//           const pageAds = filteredAds.slice(start, start + PAGE_SIZE);
//           const lines = pageAds.map((ad, i) => p2pFmt2(ad, start + i));
//           let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page ${newPage}/${totalPages})\n\n`;
//           msg += lines.join("\n\n");
//           msg += `\n\nReply with the ad number to select it.`;
//           if (newPage < totalPages) msg += " Reply *next* for more.";
//           msg += " Reply *0* to go back.";
//           await sendText(phone, msg);
//           return;
//         }

//         const adIdx = parseInt(t, 10) - 1;
//         if (isNaN(adIdx) || adIdx < 0 || adIdx >= filteredAds.length) {
//           await sendText(
//             phone,
//             `⚠️ Please reply with an ad number between 1 and ${filteredAds.length}, *next* for more, or *0* to go back.`,
//           );
//           return;
//         }

//         const selectedAd = filteredAds[adIdx];
//         session.p2p.selectedAd = selectedAd;
//         saveSession(phone, session);

//         function pf3(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const rv = pf3([
//           selectedAd.price,
//           selectedAd.rate,
//           selectedAd.unitPrice,
//           selectedAd.amountPerUnit,
//         ]);
//         const rateDisplay =
//           rv && isFinite(Number(rv)) && Number(rv) > 0
//             ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//             : "N/A";
//         const minA =
//           pf3([
//             selectedAd.minLimit,
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//           ]) || "N/A";
//         const maxA =
//           pf3([
//             selectedAd.maxLimit,
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//           ]) || "N/A";
//         const uo =
//           selectedAd.userId ||
//           selectedAd.merchant ||
//           selectedAd.user ||
//           selectedAd.owner;
//         const merchantName =
//           (typeof uo === "object"
//             ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() || uo.username
//             : null) || "Merchant";
//         const payType =
//           selectedAd.paymentDetails?.type ||
//           (selectedAd.paymentMethods || []).join("/") ||
//           "—";
//         const dirLine =
//           userIntent === "BUY"
//             ? `You will *pay ${dFrom}* and receive *${dTo}*.`
//             : `You will *sell ${dTo}* and receive *${dFrom}*.`;

//         await sendText(
//           phone,
//           `✅ *Ad Selected*\n\n` +
//             `Rate: ${rateDisplay}\n` +
//             `Merchant: ${merchantName}\n` +
//             `Trade limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n` +
//             `Payment method: ${payType}\n` +
//             `${dirLine}\n\n` +
//             `Reply *confirm* to continue or *0* to go back.`,
//         );
//         session.state = "P2P_CONFIRM_AD";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_CONFIRM_AD": {
//         const t = input.trim().toLowerCase();
//         if (t === "0") {
//           session.state = "P2P_SELECT_AD";
//           session.p2p.selectedAd = undefined;
//           session.p2p.adsPage = 1;
//           saveSession(phone, session);
//           const filteredAds = session.p2p.filteredAds || [];
//           const PAGE_SIZE = 5;
//           const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
//           const pFrom = session.p2p.pairFrom;
//           const pTo = session.p2p.pairTo;
//           const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//           const dTo = pTo === "CNGN" ? "NGN" : pTo;
//           const userIntent = session.p2p.userIntent;
//           const pageAds = filteredAds.slice(0, PAGE_SIZE);
//           function pf(v) {
//             return v.find((x) => x !== undefined && x !== null && x !== "");
//           }
//           const lines = pageAds.map((ad, i) => {
//             const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
//             const rl =
//               rv && isFinite(Number(rv)) && Number(rv) > 0
//                 ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//                 : "Rate: N/A";
//             const minA =
//               pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
//             const maxA =
//               pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
//             const uo = ad.userId || ad.merchant || ad.user || ad.owner;
//             const mer =
//               (typeof uo === "object"
//                 ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
//                   uo.username
//                 : null) || "Merchant";
//             const avail =
//               ad.availableAmount || ad.amount || ad.balance || "N/A";
//             const pt =
//               (ad.paymentMethods || []).join(", ") ||
//               ad.paymentDetails?.type ||
//               "—";
//             return `${i + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${pt}`;
//           });
//           let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
//           msg += lines.join("\n\n");
//           msg += `\n\nReply with the ad number to select it.`;
//           if (totalPages > 1) msg += " Reply *next* for more ads.";
//           msg += " Reply *0* to go back.";
//           await sendText(phone, msg);
//           return;
//         }
//         if (t !== "confirm") {
//           await sendText(
//             phone,
//             "Reply *confirm* to continue with this ad, or *0* to go back.",
//           );
//           return;
//         }

//         // Prompt for amount
//         const selectedAd = session.p2p.selectedAd;
//         const pFrom = session.p2p.pairFrom;
//         const pTo = session.p2p.pairTo;
//         const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
//         const dTo = pTo === "CNGN" ? "NGN" : pTo;
//         const userIntent = session.p2p.userIntent;
//         function pf2(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const rv = pf2([
//           selectedAd.price,
//           selectedAd.rate,
//           selectedAd.unitPrice,
//           selectedAd.amountPerUnit,
//         ]);
//         const rateDisplay =
//           rv && isFinite(Number(rv)) && Number(rv) > 0
//             ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
//             : "N/A";
//         const minA =
//           pf2([
//             selectedAd.minLimit,
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//           ]) || "N/A";
//         const maxA =
//           pf2([
//             selectedAd.maxLimit,
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//           ]) || "N/A";

//         let prompt =
//           userIntent === "BUY"
//             ? `💸 *How much ${dFrom} do you want to spend to buy ${dTo}?*\n`
//             : `💸 *How much ${dFrom} do you want to receive by selling ${dTo}?*\n`;
//         prompt += `Rate: ${rateDisplay}\n`;
//         prompt += `Enter an amount between *${Number(minA).toLocaleString()}* and *${Number(maxA).toLocaleString()}* ${dFrom}.`;
//         await sendText(phone, prompt);
//         session.state = "P2P_ENTER_AMOUNT";
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_ENTER_AMOUNT": {
//         const amount = parseFloat(input.replace(/,/g, ""));
//         if (!isFinite(amount) || amount <= 0) {
//           await sendText(
//             phone,
//             "❌ Invalid amount. Please enter a valid number.",
//           );
//           return;
//         }
//         const selectedAd = session.p2p.selectedAd;
//         function pf3(v) {
//           return v.find((x) => x !== undefined && x !== null && x !== "");
//         }
//         const minA = Number(
//           pf3([
//             selectedAd.minAmount,
//             selectedAd.min,
//             selectedAd.minimum,
//             selectedAd.minLimit,
//           ]),
//         );
//         const maxA = Number(
//           pf3([
//             selectedAd.maxAmount,
//             selectedAd.max,
//             selectedAd.maximum,
//             selectedAd.maxLimit,
//           ]),
//         );
//         if (isFinite(minA) && amount < minA) {
//           await sendText(
//             phone,
//             `❌ Amount is below the minimum (${minA.toLocaleString()}). Please enter a higher amount.`,
//           );
//           return;
//         }
//         if (isFinite(maxA) && amount > maxA) {
//           await sendText(
//             phone,
//             `❌ Amount is above the maximum (${maxA.toLocaleString()}). Please enter a lower amount.`,
//           );
//           return;
//         }
//         session.p2p.amountSource = amount;

//         const userIntent = (session.p2p.userIntent || "").toUpperCase();
//         const adType = (selectedAd.type || "").toUpperCase();
//         let tradeType;
//         if (userIntent === "BUY" && adType === "SELL") tradeType = "BUY";
//         else if (userIntent === "SELL" && adType === "BUY") tradeType = "SELL";
//         else tradeType = userIntent;
//         session.p2p.tradeType = tradeType;
//         saveSession(phone, session);

//         if (tradeType === "SELL") {
//           const fiatLabel =
//             session.p2p.pairFrom === "CNGN" ? "NGN" : session.p2p.pairFrom;
//           await sendText(
//             phone,
//             `💳 *How would you like to receive your ${fiatLabel} payment?*\n\n` +
//               `1️⃣  Bank Transfer\n` +
//               `2️⃣  Alipay\n\n` +
//               `Reply *1* or *2*.`,
//           );
//           session.state = "P2P_PAYMENT_METHOD";
//           saveSession(phone, session);
//           return;
//         }

//         // BUY — initiate trade immediately (no payment details from user needed)
//         return await _p2pInitiateTrade(
//           phone,
//           session,
//           sendText,
//           sendImage,
//           api,
//           saveSession,
//         );
//       }

//       case "P2P_PAYMENT_METHOD": {
//         const P2P_BANKS = [
//           { name: "Access Bank", code: "ABNGNGLA" },
//           { name: "Diamond Bank", code: "DBLNNGLA" },
//           { name: "Fidelity Bank", code: "FIDTNGLA" },
//           { name: "FCMB", code: "FCMBNGLA" },
//           { name: "First Bank Of Nigeria", code: "FBNINGLA" },
//           { name: "Guaranty Trust Bank", code: "GTBINGLA" },
//           { name: "Polaris Bank", code: "PRDTNGLA" },
//           { name: "Union Bank", code: "UBNINGLA" },
//           { name: "United Bank for Africa", code: "UNAFNGLA" },
//           { name: "Zenith Bank", code: "ZEIBNGLA" },
//           { name: "Wema Bank", code: "WEMANGLA" },
//           { name: "Kuda Microfinance Bank", code: "KUDANGPC" },
//           { name: "OPay", code: "OPAYNGPC" },
//           { name: "PalmPay", code: "PALMNGPC" },
//           { name: "Moniepoint MFB", code: "MONINGPC" },
//           { name: "Stanbic IBTC Bank", code: "SBICNGLA" },
//           { name: "Sterling Bank", code: "NAMENGLA" },
//           { name: "Ecobank Bank", code: "ECOCNGLA" },
//           { name: "Heritage Bank", code: "HBCLNGLA" },
//           { name: "Keystone Bank", code: "PLNINGLA" },
//           { name: "Unity Bank", code: "ICITNGLA" },
//           { name: "Jaiz Bank", code: "JAIZNGLA" },
//           { name: "Safe Haven MFB", code: "SAHVNGPC" },
//           { name: "Citibank", code: "CITINGLA" },
//           { name: "Standard Chartered Bank", code: "SCBLNGLA" },
//           { name: "Suntrust Bank", code: "SUTGNGLA" },
//           { name: "Providus Bank", code: "PROVNGLA" },
//         ];
//         session.p2p._banks = P2P_BANKS; // store for use in PAYMENT_DETAILS step

//         if (input === "1") {
//           session.p2p.paymentMethodType = "BANK";
//           session.state = "P2P_PAYMENT_DETAILS";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `🏦 *Bank Details*\n\n` +
//               `Enter your bank details in this exact format:\n` +
//               `*Bank Name, Account Name, Account Number*\n\n` +
//               `Example: Access Bank, John Doe, 0123456789`,
//           );
//           return;
//         }
//         if (input === "2") {
//           session.p2p.paymentMethodType = "ALIPAY";
//           session.p2p.alipayStep = "NAME_EMAIL";
//           session.state = "P2P_PAYMENT_DETAILS";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `🇨🇳 *Alipay Details*\n\n` +
//               `Enter your Alipay account name and email separated by a comma.\n\n` +
//               `Format: *Account Name, Email*\n` +
//               `Example: John Doe, john@example.com`,
//           );
//           return;
//         }
//         await sendText(
//           phone,
//           "Please reply *1* for Bank Transfer or *2* for Alipay.",
//         );
//         return;
//       }

//       case "P2P_PAYMENT_DETAILS": {
//         const P2P_BANKS = session.p2p._banks || [];

//         if (session.p2p.paymentMethodType === "BANK") {
//           const parts = input.split(",").map((s) => s.trim());
//           if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
//             await sendText(
//               phone,
//               "❌ Please provide all three details separated by commas.\n\n" +
//                 "Format: *Bank Name, Account Name, Account Number*\n" +
//                 "Example: Access Bank, John Doe, 0123456789",
//             );
//             return;
//           }
//           const [bankName, accountName, accountNumber] = parts;
//           const norm = bankName.trim().toLowerCase();
//           const bank = P2P_BANKS.find((b) => {
//             const bn = b.name.trim().toLowerCase();
//             return bn === norm || bn.includes(norm) || norm.includes(bn);
//           });
//           if (!bank) {
//             const bankList = P2P_BANKS.map((b) => b.name).join(", ");
//             await sendText(
//               phone,
//               `❌ Bank not recognised.\n\nSupported banks:\n${bankList}\n\nPlease try again.`,
//             );
//             return;
//           }
//           session.p2p.paymentDetails = {
//             bankName: bank.name,
//             accountName,
//             accountNumber,
//             bankCode: bank.code,
//             country: "NG",
//             type: "BANK",
//           };
//           saveSession(phone, session);
//           return await _p2pInitiateTrade(
//             phone,
//             session,
//             sendText,
//             sendImage,
//             api,
//             saveSession,
//           );
//         }

//         if (session.p2p.paymentMethodType === "ALIPAY") {
//           if (session.p2p.alipayStep === "NAME_EMAIL") {
//             const parts = input.split(",").map((s) => s.trim());
//             if (parts.length < 2 || !parts[0] || !parts[1]) {
//               await sendText(
//                 phone,
//                 "❌ Please provide both details separated by a comma.\n" +
//                   "Format: *Account Name, Email*",
//               );
//               return;
//             }
//             session.p2p.alipayAccountName = parts[0];
//             session.p2p.alipayEmail = parts[1];
//             session.p2p.alipayStep = "QR_TEXT";
//             saveSession(phone, session);
//             await sendText(
//               phone,
//               `✅ Got it!\n\n📸 *Send your Alipay QR barcode image now.*\n\nYou can:\n• Send the barcode as a *photo* directly in this chat\n• Or paste the image *URL*\n• Or type *skip* to continue without one.`,
//             );
//             return;
//           }
//           if (session.p2p.alipayStep === "QR_TEXT") {
//             let qrUrl = "";
//             if (input.trim().toLowerCase() === "skip") {
//               qrUrl = "";
//             } else if (input.trim() === "__IMAGE__" && mediaId) {
//               // User sent a WhatsApp photo — download and upload to Cloudinary
//               await sendText(
//                 phone,
//                 "⏳ Processing your QR image, please wait...",
//               );
//               try {
//                 const { buffer, mimeType } = await downloadMedia(mediaId);
//                 qrUrl = await uploadToStorage(buffer, mimeType);
//                 console.log("[BOT] Alipay QR uploaded to Cloudinary:", qrUrl);
//               } catch (err) {
//                 console.error(
//                   "[BOT] Failed to upload Alipay QR image:",
//                   err?.message || err,
//                 );
//                 await sendText(
//                   phone,
//                   "⚠️ Could not process your QR image. Continuing without it.",
//                 );
//                 qrUrl = "";
//               }
//             } else {
//               // User pasted a direct URL
//               qrUrl = input.trim();
//             }
//             session.p2p.paymentDetails = {
//               alipayAccountName: session.p2p.alipayAccountName,
//               alipayEmail: session.p2p.alipayEmail,
//               alipayQrImage: qrUrl,
//               country: "CN",
//               type: "ALIPAY",
//             };
//             saveSession(phone, session);
//             return await _p2pInitiateTrade(
//               phone,
//               session,
//               sendText,
//               sendImage,
//               api,
//               saveSession,
//             );
//           }
//         }

//         await sendText(
//           phone,
//           "Unexpected state. Returning to menu.\n\n" + MAIN_MENU,
//         );
//         session.state = "MENU";
//         session.p2p = undefined;
//         saveSession(phone, session);
//         return;
//       }

//       case "P2P_ACTIVE_TRADE": {
//         const cmd = input.trim().toLowerCase();
//         const ref = session.p2p && session.p2p.tradeReference;
//         const tradeType = (session.p2p && session.p2p.tradeType) || "BUY";

//         // ── OTP input for SELL crypto release ──────────────────────────────
//         if (session.p2p && session.p2p.awaitingOtp) {
//           if (!/^[0-9]{6}$/.test(input.trim())) {
//             await sendText(
//               phone,
//               "❌ Please enter the 6-digit OTP sent to your email.",
//             );
//             return;
//           }
//           await sendText(phone, "⏳ Releasing your crypto...");
//           try {
//             await api.confirmAndReleaseCrypto(session.token, ref, {
//               otpCode: input.trim(),
//             });
//             await sendText(
//               phone,
//               `✅ *Crypto released successfully!*\n\nTrade complete.\nReference: ${ref}\n\nThank you for trading on Finstack!\n\n` +
//                 MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\nPlease check the OTP and try again, or type *dispute* to open a dispute.`,
//             );
//           }
//           return;
//         }

//         // ── Exit commands — let user leave a completed/stuck trade ──────────
//         if (["0", "menu", "done", "back", "exit"].includes(cmd)) {
//           session.state = "MENU";
//           session.p2p = undefined;
//           saveSession(phone, session);
//           await sendText(phone, `🏠 Returning to main menu.\n\n${MAIN_MENU}`);
//           return;
//         }

//         // ── Trade status ────────────────────────────────────────────────────
//         if (cmd === "status" || cmd === "view") {
//           const FINAL_STATUSES = [
//             "COMPLETED",
//             "CANCELLED",
//             "CANCELLED_REVERSED",
//             "DISPUTED",
//             "EXPIRED",
//           ];
//           let status = "Unknown";
//           try {
//             const resp = await api.getTradeDetails(session.token, ref);
//             const trade = resp.data || resp.trade || resp;
//             function pf(v) {
//               return v.find((x) => x !== undefined && x !== null && x !== "");
//             }
//             status = trade.status || "Unknown";
//             const crypto = (
//               pf([trade.currencyTarget, trade.cryptoType, trade.asset]) ||
//               "Crypto"
//             ).replace("CNGN", "NGN");
//             const amount =
//               pf([
//                 trade.amountCrypto,
//                 trade.amountTarget,
//                 trade.cryptoAmount,
//               ]) || "N/A";
//             const fiatTotal = (
//               Number(
//                 pf([trade.amountFiat, trade.fiatAmount, trade.amountSource]),
//               ) || 0
//             ).toLocaleString();
//             const fiat = (
//               trade.fiat ||
//               trade.fiatCurrency ||
//               trade.currencySource ||
//               "Fiat"
//             ).replace("CNGN", "NGN");
//             await sendText(
//               phone,
//               `📋 *Trade Details*\n\n` +
//                 `Reference: ${ref}\n` +
//                 `Status: *${status}*\n` +
//                 `Crypto: ${amount} ${crypto}\n` +
//                 `Fiat Total: ${fiatTotal} ${fiat}`,
//             );
//           } catch (err) {
//             await sendText(
//               phone,
//               "❌ Could not fetch trade details right now.",
//             );
//           }
//           if (FINAL_STATUSES.includes(status.toUpperCase())) {
//             await sendText(
//               phone,
//               `✅ This trade is *${status}* and no further action is needed.\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } else {
//             await sendText(
//               phone,
//               _p2pTradeMenu(tradeType) +
//                 "\n\n_(Type *0* or *menu* to return to the main menu)_",
//             );
//           }
//           return;
//         }

//         // ── BUY: buyer confirms they have sent payment ──────────────────────
//         if (cmd === "paid" && tradeType === "BUY") {
//           await sendText(phone, "⏳ Confirming your payment...");
//           try {
//             await api.confirmBuyerPayment(session.token, ref);
//             await sendText(
//               phone,
//               `✅ *Payment confirmed!*\n\nThe merchant has been notified.\nReference: ${ref}\n\n` +
//                 `Please wait for the merchant to release your crypto.\n\n` +
//                 `Type *status* to check progress, *dispute* if there is an issue, or *0* to return to the main menu.`,
//             );
//           } catch (err) {
//             await sendText(phone, `❌ ${api.safeApiError(err)}`);
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // ── SELL: user confirms they received fiat, triggers OTP ────────────
//         if (cmd === "received" && tradeType === "SELL") {
//           await sendText(phone, "⏳ Sending OTP to your email...");
//           try {
//             await api.initiateSettlementOTP(session.token, ref);
//             await sendText(
//               phone,
//               `🔐 *Enter OTP to Release Crypto*\n\n` +
//                 `A 6-digit OTP has been sent to your email.\n\n` +
//                 `⚠️ Only proceed if you have confirmed the payment has arrived in your account!\n\n` +
//                 `Please type the 6-digit OTP:`,
//             );
//             session.p2p.awaitingOtp = true;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ Could not send OTP: ${api.safeApiError(err)}`,
//             );
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // ── Cancel trade ────────────────────────────────────────────────────
//         if (cmd === "cancel") {
//           await sendText(phone, "⏳ Cancelling trade...");
//           try {
//             await api.cancelTrade(session.token, ref);
//             await sendText(
//               phone,
//               `✅ Trade cancelled.\nReference: ${ref}\n\n` + MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             const errMsg = api.safeApiError(err);
//             const isFinal =
//               errMsg.toLowerCase().includes("final state") ||
//               errMsg.toLowerCase().includes("completed") ||
//               errMsg.toLowerCase().includes("already");
//             if (isFinal) {
//               await sendText(
//                 phone,
//                 `⚠️ This trade is already in a final state and cannot be cancelled.\n\n` +
//                   `Type *status* to see the current state, or type *0* to return to the main menu.`,
//               );
//             } else {
//               await sendText(phone, `❌ Could not cancel: ${errMsg}`);
//               await sendText(
//                 phone,
//                 _p2pTradeMenu(tradeType) +
//                   "\n\n_(Type *0* or *menu* to return to the main menu)_",
//               );
//             }
//           }
//           return;
//         }

//         // ── Open dispute ────────────────────────────────────────────────────
//         if (cmd === "dispute") {
//           await sendText(phone, "⏳ Opening dispute...");
//           try {
//             const client = require("axios").create({
//               baseURL:
//                 process.env.FINSTACK_API_URL ||
//                 "https://api.usefinstack.co/api",
//               headers: {
//                 Authorization: `Bearer ${session.token}`,
//                 "Content-Type": "application/json",
//               },
//             });
//             await client.post(`/trade/${ref}/dispute`, {
//               reason: "Raised via WhatsApp bot",
//             });
//             await sendText(
//               phone,
//               `✅ *Dispute opened.*\nReference: ${ref}\n\nOur team will review this trade. Keep your payment proof ready.\n\n` +
//                 MAIN_MENU,
//             );
//             session.state = "MENU";
//             session.p2p = undefined;
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(phone, `❌ ${api.safeApiError(err)}`);
//             await sendText(phone, _p2pTradeMenu(tradeType));
//           }
//           return;
//         }

//         // Default — show trade menu with exit hint
//         await sendText(
//           phone,
//           _p2pTradeMenu(tradeType) +
//             "\n\n_(Type *0* or *menu* to return to the main menu)_",
//         );
//         return;
//       }

//       // ─── ORDER PAGINATION ──────────────────────────────────────────────────
//       case "ORDER_PAGINATION": {
//         if (input.trim().toLowerCase() === "next") {
//           session.orderPage = (session.orderPage || 1) + 1;
//           saveSession(phone, session);
//           await sendText(phone, "⏳ Fetching more orders...");
//           try {
//             const data = await api.getMyOrders(
//               session.token,
//               session.orderPage,
//               5,
//             );
//             const trades = data.trades || [];
//             const total = data.total || 0;
//             const pageSize = data.pageSize || 5;
//             const totalPages = Math.ceil(total / pageSize) || 1;
//             if (!trades || trades.length === 0) {
//               await sendText(phone, "No more orders.\n\n" + MAIN_MENU);
//               session.state = "MENU";
//               saveSession(phone, session);
//               return;
//             }
//             const lines = trades.map((o, i) => {
//               const s =
//                 o.status === "COMPLETED"
//                   ? "Completed"
//                   : o.status === "PENDING"
//                     ? "Pending"
//                     : o.status === "DISPUTED" || o.status === "DISPUTE_PENDING"
//                       ? "Dispute"
//                       : o.status === "CANCELLED_REVERSED"
//                         ? "Cancelled"
//                         : o.status || "Unknown";
//               return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
//             });
//             let message = `🔄 *My Recent Orders (Page ${session.orderPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//             if (session.orderPage < totalPages)
//               message += "Reply *next* to see more.\n\n";
//             message += MAIN_MENU;
//             await sendText(phone, message);
//             session.state =
//               session.orderPage < totalPages ? "ORDER_PAGINATION" : "MENU";
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             saveSession(phone, session);
//           }
//         } else {
//           session.state = "MENU";
//           saveSession(phone, session);
//           await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
//         }
//         break;
//       }

//       // ─── TRANSACTION PAGINATION ────────────────────────────────────────────
//       case "TXN_PAGINATION": {
//         if (input.trim().toLowerCase() === "next") {
//           session.txnPage = (session.txnPage || 1) + 1;
//           saveSession(phone, session);
//           await sendText(phone, "⏳ Fetching more transactions...");
//           try {
//             const data = await api.getMyTransactions(session.token, {
//               page: session.txnPage,
//               limit: 5,
//             });
//             const txns =
//               data.transactions || (data.data && data.data.transactions);
//             const totalPages = data.totalPages || 1;
//             if (!txns || txns.length === 0) {
//               await sendText(phone, "No more transactions.\n\n" + MAIN_MENU);
//               session.state = "MENU";
//               saveSession(phone, session);
//               return;
//             }
//             const lines = txns.map((t, i) => {
//               const s =
//                 t.status === "COMPLETED"
//                   ? "Completed"
//                   : t.status === "PENDING"
//                     ? "Pending"
//                     : "Failed";
//               return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
//             });
//             let message = `📄 *Recent Transactions (Page ${session.txnPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
//             if (session.txnPage < totalPages)
//               message += "Reply *next* to see more.\n\n";
//             message += MAIN_MENU;
//             await sendText(phone, message);
//             session.state =
//               session.txnPage < totalPages ? "TXN_PAGINATION" : "MENU";
//             saveSession(phone, session);
//           } catch (err) {
//             await sendText(
//               phone,
//               `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//             );
//             session.state = "MENU";
//             saveSession(phone, session);
//           }
//         } else {
//           session.state = "MENU";
//           saveSession(phone, session);
//           await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
//         }
//         break;
//       }

//       // ─── DEPOSIT FLOW ──────────────────────────────────────────────────────
//       // NGN → CNGN only. fiatCurrency and stablecoin are pre-set in MENU case 7.
//       case "DEPOSIT_AMOUNT": {
//         const amount = parseFloat(input.replace(/,/g, ""));
//         if (isNaN(amount) || amount <= 0) {
//           await sendText(phone, "⚠️ Please enter a valid amount (e.g. 1000):");
//           return;
//         }
//         session.deposit.amount = amount;
//         saveSession(phone, session);
//         await sendText(phone, "⏳ Initiating deposit...");
//         try {
//           const res = await api.initiateOnramp(session.token, session.deposit);
//           if (res.success && res.data) {
//             const d = res.data;
//             // validUntil may contain nanoseconds: 2026-05-18T13:09:12.861436532Z
//             // JS Date only handles milliseconds, so trim excess digits
//             let expiryDisplay = "N/A";
//             if (d.validUntil) {
//               try {
//                 const isoFixed = d.validUntil.replace(
//                   /(\.\d{3})\d+(Z)/,
//                   "$1$2",
//                 );
//                 const expDate = new Date(isoFixed);
//                 expiryDisplay = expDate.toLocaleString("en-GB", {
//                   day: "2-digit",
//                   month: "short",
//                   year: "numeric",
//                   hour: "2-digit",
//                   minute: "2-digit",
//                   second: "2-digit",
//                   timeZone: "UTC",
//                   timeZoneName: "short",
//                 });
//               } catch (_) {
//                 expiryDisplay =
//                   d.validUntil.replace("T", " ").substring(0, 19) + " UTC";
//               }
//             }
//             const fee = Number(d.amountToTransfer) - amount;
//             const feeNote =
//               fee > 0 ? ` _(includes ${fee} NGN processing fee)_` : "";
//             await sendText(
//               phone,
//               `💵 *Deposit Instructions*\n\n` +
//                 `🏦 Bank: ${d.bankName}\n` +
//                 `📋 Account Number: ${d.accountNumber}\n` +
//                 `👤 Account Name: ${d.accountName}\n` +
//                 `💰 Amount to Transfer: ${Number(d.amountToTransfer).toLocaleString()} ${d.currency}${feeNote}\n` +
//                 `⏳ Expires: ${expiryDisplay}\n\n` +
//                 `⚠️ Transfer the *exact amount* before the account expires.\n\n` +
//                 MAIN_MENU,
//             );
//           } else {
//             await sendText(
//               phone,
//               `❌ ${res.message || "Deposit initiation failed."}\n\n${MAIN_MENU}`,
//             );
//           }
//         } catch (err) {
//           await sendText(phone, `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`);
//         }
//         session.deposit = undefined;
//         session.state = "MENU";
//         saveSession(phone, session);
//         break;
//       }

//       // ─── WITHDRAW FLOW ─────────────────────────────────────────────────────
//       //
//       // State machine:
//       //   WITHDRAW_TYPE
//       //     ├─ fiat  → WITHDRAW_FIAT_AMOUNT → WITHDRAW_FIAT_ACCOUNT
//       //     │          → WITHDRAW_FIAT_BANK → WITHDRAW_OTP (walletCurrency=CNGN)
//       //     └─ crypto → WITHDRAW_CRYPTO_AMOUNT → WITHDRAW_CRYPTO_ADDRESS
//       //                 → WITHDRAW_CRYPTO_NETWORK → WITHDRAW_OTP (walletCurrency=USDC)
//       //
//       //   WITHDRAW_OTP: verifies OTP, calls completeFiatWithdrawal or completeCryptoWithdrawal

//       case "WITHDRAW_TYPE": {
//         const type = input.toLowerCase();
//         if (type === "fiat") {
//           session.state = "WITHDRAW_FIAT_AMOUNT";
//           session.withdraw = { type: "fiat" };
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Enter the *amount* to withdraw in NGN (numbers only, e.g. *5000*):",
//           );
//         } else if (type === "crypto") {
//           session.state = "WITHDRAW_CRYPTO_AMOUNT";
//           session.withdraw = { type: "crypto" };
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "Enter the *amount* to withdraw in USDC (numbers only, e.g. *10*):",
//           );
//         } else {
//           await sendText(phone, "Please reply with *fiat* or *crypto*:");
//         }
//         break;
//       }

//       // ── FIAT path ────────────────────────────────────────────────────────────

//       case "WITHDRAW_FIAT_AMOUNT": {
//         const amt = parseFloat(input.trim());
//         if (isNaN(amt) || amt <= 0) {
//           await sendText(phone, "Please enter a valid amount, e.g. *5000*:");
//           return;
//         }
//         session.withdraw.amount = amt;
//         session.withdraw.walletCurrency = "CNGN";
//         session.withdraw.fiatCurrency = "NGN";
//         session.state = "WITHDRAW_FIAT_ACCOUNT";
//         saveSession(phone, session);
//         await sendText(phone, "Enter your *bank account number*:");
//         break;
//       }

//       case "WITHDRAW_FIAT_ACCOUNT": {
//         const acct = input.trim();
//         if (!/^\d{10}$/.test(acct)) {
//           await sendText(
//             phone,
//             "Account number must be exactly 10 digits. Please try again:",
//           );
//           return;
//         }
//         session.withdraw.destinationAccountNumber = acct;
//         session.state = "WITHDRAW_FIAT_BANK";
//         saveSession(phone, session);

//         // Show the supported bank list for convenience
//         const SUPPORTED_BANKS = [
//           { name: "Access Bank", code: "ABNGNGLA" },
//           { name: "Diamond Bank", code: "DBLNNGLA" },
//           { name: "Fidelity Bank", code: "FIDTNGLA" },
//           { name: "FCMB", code: "FCMBNGLA" },
//           { name: "First Bank Of Nigeria", code: "FBNINGLA" },
//           { name: "Guaranty Trust Bank", code: "GTBINGLA" },
//           { name: "Polaris Bank", code: "PRDTNGLA" },
//           { name: "Union Bank", code: "UBNINGLA" },
//           { name: "United Bank for Africa", code: "UNAFNGLA" },
//           { name: "Citibank", code: "CITINGLA" },
//           { name: "Ecobank", code: "ECOCNGLA" },
//           { name: "Heritage Bank", code: "HBCLNGLA" },
//           { name: "Keystone Bank", code: "PLNINGLA" },
//           { name: "Stanbic IBTC", code: "SBICNGLA" },
//           { name: "Standard Chartered", code: "SCBLNGLA" },
//           { name: "Sterling Bank", code: "NAMENGLA" },
//           { name: "Unity Bank", code: "ICITNGLA" },
//           { name: "Suntrust Bank", code: "SUTGNGLA" },
//           { name: "Providus Bank", code: "PROVNGLA" },
//           { name: "Jaiz Bank", code: "JAIZNGLA" },
//           { name: "Zenith Bank", code: "ZEIBNGLA" },
//           { name: "Wema Bank", code: "WEMANGLA" },
//           { name: "Kuda MFB", code: "KUDANGPC" },
//           { name: "OPay", code: "OPAYNGPC" },
//           { name: "PalmPay", code: "PALMNGPC" },
//           { name: "Moniepoint MFB", code: "MONINGPC" },
//           { name: "Safe Haven MFB", code: "SAHVNGPC" },
//         ];
//         // Store list in session so WITHDRAW_FIAT_BANK can look up the code
//         session.withdraw._bankList = SUPPORTED_BANKS;
//         saveSession(phone, session);

//         const bankMenu = SUPPORTED_BANKS.map(
//           (b, i) => `${i + 1}. ${b.name}`,
//         ).join("\n");
//         await sendText(
//           phone,
//           `Enter your *bank name* exactly as shown (or type a number):\n\n${bankMenu}`,
//         );
//         break;
//       }

//       case "WITHDRAW_FIAT_BANK": {
//         const bankList = session.withdraw._bankList || [];
//         const raw = input.trim();
//         let matched = null;

//         // Allow selecting by number
//         const idx = parseInt(raw, 10);
//         if (!isNaN(idx) && idx >= 1 && idx <= bankList.length) {
//           matched = bankList[idx - 1];
//         } else {
//           // Fuzzy name match
//           const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
//           matched = bankList.find(
//             (b) =>
//               norm(b.name).includes(norm(raw)) ||
//               norm(raw).includes(norm(b.name)),
//           );
//         }

//         if (!matched) {
//           await sendText(
//             phone,
//             "Bank not recognised. Please enter the exact name or number from the list:",
//           );
//           return;
//         }

//         session.withdraw.bankName = matched.name;
//         session.withdraw.institutionCode = matched.code;
//         delete session.withdraw._bankList;
//         session.state = "WITHDRAW_FIAT_ACCOUNT_NAME";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Enter the *account holder name* on the account:",
//         );
//         break;
//       }

//       case "WITHDRAW_FIAT_ACCOUNT_NAME": {
//         session.withdraw.accountName = input.trim();

//         // All fiat details collected — initiate withdrawal to trigger OTP
//         await sendText(phone, "⏳ Sending OTP to your email, please wait...");
//         try {
//           await api.initiateWithdrawal(session.token, {
//             walletCurrency: session.withdraw.walletCurrency,
//             amount: session.withdraw.amount,
//           });
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.withdraw = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         session.state = "WITHDRAW_OTP";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `✅ A 6-digit OTP has been sent to your registered email.\n\nPlease enter the OTP to confirm your withdrawal of ₦${session.withdraw.amount.toLocaleString()}:`,
//         );
//         break;
//       }

//       // ── CRYPTO path ─────────────────────────────────────────────────────────

//       case "WITHDRAW_CRYPTO_AMOUNT": {
//         const amt = parseFloat(input.trim());
//         if (isNaN(amt) || amt <= 0) {
//           await sendText(phone, "Please enter a valid amount, e.g. *10*:");
//           return;
//         }
//         session.withdraw.amount = amt;
//         session.withdraw.walletCurrency = "USDC";
//         session.state = "WITHDRAW_CRYPTO_ADDRESS";
//         saveSession(phone, session);
//         await sendText(phone, "Enter the *recipient wallet address*:");
//         break;
//       }

//       case "WITHDRAW_CRYPTO_ADDRESS": {
//         session.withdraw.externalCryptoAddress = input.trim();
//         session.state = "WITHDRAW_CRYPTO_NETWORK";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "Enter the *network* (e.g. ERC20, TRC20, BEP20):",
//         );
//         break;
//       }

//       case "WITHDRAW_CRYPTO_NETWORK": {
//         session.withdraw.network = input.trim().toUpperCase();

//         // All crypto details collected — initiate withdrawal to trigger OTP
//         await sendText(phone, "⏳ Sending OTP to your email, please wait...");
//         try {
//           await api.initiateWithdrawal(session.token, {
//             walletCurrency: session.withdraw.walletCurrency,
//             amount: session.withdraw.amount,
//           });
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//           session.state = "MENU";
//           session.withdraw = undefined;
//           saveSession(phone, session);
//           return;
//         }

//         session.state = "WITHDRAW_OTP";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           `✅ A 6-digit OTP has been sent to your registered email.\n\nPlease enter the OTP to confirm your withdrawal of ${session.withdraw.amount} USDC to:\n${session.withdraw.externalCryptoAddress}:`,
//         );
//         break;
//       }

//       // ── OTP verification (shared by fiat & crypto) ───────────────────────────

//       case "WITHDRAW_OTP": {
//         const otpCode = input.trim();
//         if (!/^\d{6}$/.test(otpCode)) {
//           await sendText(
//             phone,
//             "Please enter the 6-digit OTP from your email:",
//           );
//           return;
//         }

//         await sendText(phone, "⏳ Verifying OTP and processing withdrawal...");

//         try {
//           const w = session.withdraw;
//           let res;

//           if (w.type === "fiat") {
//             res = await api.completeFiatWithdrawal(session.token, {
//               walletCurrency: w.walletCurrency,
//               fiatCurrency: w.fiatCurrency,
//               amount: w.amount,
//               otpCode,
//               destinationAccountNumber: w.destinationAccountNumber,
//               institutionCode: w.institutionCode,
//               accountName: w.accountName,
//             });
//           } else {
//             res = await api.completeCryptoWithdrawal(session.token, {
//               walletCurrency: w.walletCurrency,
//               amount: w.amount,
//               otpCode,
//               externalCryptoAddress: w.externalCryptoAddress,
//             });
//           }

//           const ref = res.reference || res.data?.reference || "-";
//           const symbol = w.type === "fiat" ? "₦" : "";
//           const unit = w.type === "fiat" ? " NGN" : " USDC";
//           await sendText(
//             phone,
//             `✅ *Withdrawal Successful!*\n\nAmount: ${symbol}${Number(w.amount).toLocaleString()}${unit}\nRef: ${ref}\n\nYour funds are on their way. ✨\n\n${MAIN_MENU}`,
//           );
//         } catch (err) {
//           await sendText(
//             phone,
//             `❌ Withdrawal failed: ${api.safeApiError(err)}\n\nPlease try again or return to menu.\n\n${MAIN_MENU}`,
//           );
//         }

//         session.state = "MENU";
//         session.withdraw = undefined;
//         saveSession(phone, session);
//         break;
//       }

//       // ─── KYC FLOW ──────────────────────────────────────────────────────────
//       case "KYC_FIRSTNAME": {
//         session.kyc = session.kyc || {};
//         session.kyc.firstname = input;
//         session.state = "KYC_LASTNAME";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *last name*?");
//         break;
//       }

//       case "KYC_LASTNAME": {
//         session.kyc.lastname = input;
//         session.state = "KYC_GENDER";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *gender*? (MALE/FEMALE)");
//         break;
//       }

//       case "KYC_GENDER": {
//         const gender = input.trim().toUpperCase();
//         if (gender !== "MALE" && gender !== "FEMALE") {
//           await sendText(phone, "Please reply MALE or FEMALE.");
//           return;
//         }
//         session.kyc.gender = gender;
//         session.state = "KYC_DOB";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *date of birth*? (YYYY-MM-DD)");
//         break;
//       }

//       case "KYC_DOB": {
//         if (!/^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
//           await sendText(phone, "Enter date in YYYY-MM-DD format:");
//           return;
//         }
//         session.kyc.dob = input.trim();
//         session.state = "KYC_PHONE";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *phone number*?");
//         break;
//       }

//       case "KYC_PHONE": {
//         session.kyc.phone_number = input;
//         session.state = "KYC_ADDRESS";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *residential address*?");
//         break;
//       }

//       case "KYC_ADDRESS": {
//         session.kyc.address = input;
//         session.state = "KYC_STATE";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *state*?");
//         break;
//       }

//       case "KYC_STATE": {
//         session.kyc.state = input;
//         session.state = "KYC_CITY";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *city*?");
//         break;
//       }

//       case "KYC_CITY": {
//         session.kyc.city = input;
//         session.state = "KYC_COUNTRY";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *country* of residence?");
//         break;
//       }

//       case "KYC_COUNTRY": {
//         session.kyc.country = input;
//         if (input.trim().toLowerCase() === "nigeria") {
//           session.state = "KYC_BVN";
//           saveSession(phone, session);
//           await sendText(phone, "Enter your *BVN*:");
//         } else {
//           session.state = "KYC_ID_TYPE";
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             "What is your *ID type*? (e.g., National ID, Passport)",
//           );
//         }
//         break;
//       }

//       case "KYC_BVN": {
//         session.kyc.bvn = input;
//         session.state = "KYC_NIN";
//         saveSession(phone, session);
//         await sendText(phone, "Enter your *NIN*:");
//         break;
//       }

//       case "KYC_NIN": {
//         session.kyc.nin_number = input;
//         session.state = "KYC_ID_TYPE";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "What is your *ID type*? (e.g., National ID, Passport)",
//         );
//         break;
//       }

//       case "KYC_ID_TYPE": {
//         session.kyc.id_type = input;
//         session.state = "KYC_ID_NUMBER";
//         saveSession(phone, session);
//         await sendText(phone, "What is your *ID number*?");
//         break;
//       }

//       case "KYC_ID_NUMBER": {
//         session.kyc.id_number = input;
//         session.state = "KYC_ID_EXPIRY";
//         saveSession(phone, session);
//         await sendText(
//           phone,
//           "What is your *ID expiry date*? (YYYY-MM-DD or type *none*)",
//         );
//         break;
//       }

//       case "KYC_ID_EXPIRY": {
//         session.kyc.id_expiry =
//           input.trim().toLowerCase() === "none" ? "" : input.trim();
//         await sendText(phone, "⏳ Submitting KYC...");
//         try {
//           await api.submitKyc(session.token, session.kyc);
//           session.state = "MENU";
//           session.kyc = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `✅ KYC submitted and under review.\n\n${MAIN_MENU}`,
//           );
//         } catch (err) {
//           session.state = "MENU";
//           session.kyc = undefined;
//           saveSession(phone, session);
//           await sendText(
//             phone,
//             `❌ KYC failed: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
//           );
//         }
//         break;
//       }

//       // ─── DEFAULT ───────────────────────────────────────────────────────────
//       default: {
//         clearSession(phone);
//         await sendText(phone, WELCOME_SCREEN);
//       }
//     }
//   } catch (err) {
//     console.error("[BOT] Unhandled error in state:", session.state);
//     console.error(
//       "[BOT] Error details:",
//       err?.response?.data || err?.message || err,
//     );
//     console.error("[BOT] Stack:", err?.stack);
//     await sendText(
//       phone,
//       `❌ Something went wrong (state: ${session.state}). Please try again.\n\n${MAIN_MENU}`,
//     );
//     session.state = "MENU";
//     saveSession(phone, session);
//   }
// }

// module.exports = { handleIncoming };

const { getSession, saveSession, clearSession } = require("./session");
const {
  sendText,
  sendImage,
  downloadMedia,
  uploadToStorage,
} = require("./whatsapp");
const api = require("./finstackApi");

const WELCOME_SCREEN = `Welcome to *Finstack Bot*! 

Please choose an option:

1️⃣  Login — I already have an account
2️⃣  Register — Create a new account`;

const MAIN_MENU = `*Finstack Bot Menu*

Please reply with a number:

1️⃣  Check Balances
2️⃣  Recent Transactions
3️⃣  My Orders (Trades)
4️⃣  P2P Marketplace
5️⃣  My Profile
6️⃣  KYC Verification
7️⃣  Deposit
8️⃣  Withdraw

0️⃣  Logout`;

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(n, currency = "") {
  const formatted = Number(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

function formatAd(ad, i) {
  const seller = ad.userId
    ? `${ad.userId.firstName || ""} ${ad.userId.lastName || ""}`.trim()
    : "Merchant";
  return (
    `${i + 1}. *${ad.type}* ${ad.asset}/${ad.fiat}\n` +
    `   Rate: ${formatAmount(ad.price)} ${ad.fiat}\n` +
    `   Limits: ${formatAmount(ad.minLimit)} – ${formatAmount(ad.maxLimit)} ${ad.fiat}\n` +
    `   Available: ${formatAmount(ad.availableAmount)} ${ad.asset}\n` +
    `   Seller: ${seller}\n` +
    `   Payment: ${(ad.paymentMethods || []).join(", ")}\n` +
    `   Note: ${ad.instructions || "-"}`
  );
}

function formatTradeStatus(trade) {
  const ref = trade.reference || "N/A";
  const status = trade.status || "Unknown";
  const side = trade.side || trade.type || "TRADE";
  const fiat = trade.currencySource || trade.fiat || "Fiat";
  const crypto = trade.currencyTarget || trade.asset || "Crypto";
  const amountFiat = formatAmount(trade.amountFiat || trade.amountSource || 0);
  const amountCrypto = formatAmount(
    trade.amountCrypto || trade.amountTarget || 0,
  );

  let paymentInfo = "";
  if (trade.paymentDetails) {
    const pd = trade.paymentDetails;
    if (pd.type === "ALIPAY") {
      paymentInfo = `\nAlipay Name: ${pd.alipayAccountName || "-"}\nAlipay Email: ${pd.alipayEmail || "-"}`;
    } else {
      paymentInfo = `\nBank: ${pd.bankName || "-"}\nAccount Name: ${pd.accountName || "-"}\nAccount Number: ${pd.accountNumber || "-"}`;
    }
  }

  return (
    `🔄 *Trade Details*\n\n` +
    `Ref: ${ref}\n` +
    `Status: ${status}\n` +
    `Type: ${side} ${crypto}\n` +
    `Amount: ${amountFiat} ${fiat} / ${amountCrypto} ${crypto}` +
    paymentInfo
  );
}

// ─── P2P HELPERS ───────────────────────────────────────────────────────────────

/**
 * Returns the trade action menu text appropriate for the user's role (BUY/SELL).
 */
function _p2pTradeMenu(tradeType) {
  if ((tradeType || "").toUpperCase() === "SELL") {
    return (
      `📋 *Trade Actions (SELL)*\n\n` +
      `• Type *received* — once you have received the fiat payment\n` +
      `• Type *status* — check the current trade status\n` +
      `• Type *dispute* — raise a dispute with the merchant\n` +
      `• Type *cancel* — cancel this trade\n` +
      `• Type *0* — return to main menu`
    );
  }
  // BUY (default)
  return (
    `📋 *Trade Actions (BUY)*\n\n` +
    `• Type *paid* — once you have sent the payment to the merchant\n` +
    `• Type *status* — check the current trade status\n` +
    `• Type *dispute* — raise a dispute with the merchant\n` +
    `• Type *cancel* — cancel this trade\n` +
    `• Type *0* — return to main menu`
  );
}

/**
 * Calls the API to initiate a P2P trade, handles the response (including
 * Alipay QR delivery), and moves the session to P2P_ACTIVE_TRADE.
 */
async function _p2pInitiateTrade(
  phone,
  session,
  sendText,
  sendImage,
  api,
  saveSession,
) {
  const p2p = session.p2p;
  const adId = p2p.selectedAd._id || p2p.selectedAd.id;
  const amountSource = p2p.amountSource;
  const tradeType = (p2p.tradeType || "BUY").toUpperCase();

  const extra = {};
  if (tradeType === "SELL" && p2p.paymentDetails) {
    extra.paymentDetails = p2p.paymentDetails;
  }

  await sendText(phone, "⏳ Initiating trade, please wait...");

  let trade;
  try {
    const res = await api.initiateTrade(
      session.token,
      adId,
      amountSource,
      extra,
    );
    // API may return { trade: {...} } or { data: {...} } or the object directly
    trade = res.trade || res.data || res;
  } catch (err) {
    await sendText(
      phone,
      `❌ Could not initiate trade: ${api.safeApiError(err)}\n\nPlease try again or choose a different ad.`,
    );
    session.state = "P2P_SELECT_AD";
    saveSession(phone, session);
    return;
  }

  const ref = trade.reference || trade.tradeReference || trade._id || "N/A";
  session.p2p.tradeReference = ref;
  session.p2p.tradeType = tradeType;
  session.state = "P2P_ACTIVE_TRADE";
  saveSession(phone, session);

  // ── Build confirmation message ──────────────────────────────────────────────
  function pf(v) {
    return v.find((x) => x !== undefined && x !== null && x !== "");
  }
  const cryptoAmt =
    pf([trade.amountCrypto, trade.amountTarget, trade.cryptoAmount]) || "N/A";
  const fiatAmt = Number(
    pf([trade.amountFiat, trade.amountSource, trade.fiatAmount]) || 0,
  ).toLocaleString();
  const cryptoLabel = (
    pf([trade.currencyTarget, trade.cryptoType, trade.asset]) || "Crypto"
  ).replace("CNGN", "NGN");
  const fiatLabel = (
    trade.currencySource ||
    trade.fiatCurrency ||
    trade.fiat ||
    "Fiat"
  ).replace("CNGN", "NGN");

  let confirmMsg =
    `✅ *Trade Initiated!*\n\n` +
    `Reference: *${ref}*\n` +
    `Type: ${tradeType} ${cryptoLabel}\n` +
    `Crypto: ${cryptoAmt} ${cryptoLabel}\n` +
    `Fiat: ${fiatAmt} ${fiatLabel}\n\n`;

  // ── Payment instructions ────────────────────────────────────────────────────
  if (tradeType === "BUY") {
    // Merchant's payment details may come back on the trade object
    const pd = trade.paymentDetails || trade.merchantPaymentDetails;
    if (pd) {
      if (pd.type === "ALIPAY") {
        confirmMsg +=
          `💳 *Merchant Alipay Details*\n` +
          `Name: ${pd.alipayAccountName || "-"}\n` +
          `Email: ${pd.alipayEmail || "-"}\n\n`;
        // Send QR image if available
        if (
          pd.alipayQrImage &&
          !pd.alipayQrImage.startsWith("whatsapp-media:")
        ) {
          await sendText(phone, confirmMsg);
          await sendImage(phone, pd.alipayQrImage, "Merchant Alipay QR Code");
          confirmMsg = "";
        }
      } else {
        confirmMsg +=
          `🏦 *Merchant Bank Details*\n` +
          `Bank: ${pd.bankName || "-"}\n` +
          `Account Name: ${pd.accountName || "-"}\n` +
          `Account Number: ${pd.accountNumber || "-"}\n\n`;
      }
    }
    confirmMsg += `Please send the payment to the merchant and then type *paid* to confirm.\n\n`;
  } else {
    // SELL — user waits for buyer to pay
    confirmMsg += `⏳ Waiting for the buyer to send the payment.\nType *received* once the fiat arrives in your account.\n\n`;
  }

  confirmMsg += _p2pTradeMenu(tradeType);
  await sendText(phone, confirmMsg);
}

// ───────────────────────────────────────────────────────────────────────────────

async function handleIncoming(phone, text, mediaId = null) {
  console.log(`[BOT] Received from ${phone}: "${text}"`);
  const input = text.trim();
  const session = getSession(phone);

  try {
    switch (session.state) {
      // ─── WELCOME SCREEN ────────────────────────────────────────────────────
      case "AWAIT_LOGIN_EMAIL": {
        if (input === "1") {
          session.state = "AWAIT_LOGIN_EMAIL_INPUT";
          saveSession(phone, session);
          await sendText(phone, "Please enter your registered email address:");
          return;
        }
        if (input === "2") {
          session.state = "REGISTER_FIRSTNAME";
          session.reg = {};
          saveSession(phone, session);
          await sendText(
            phone,
            "Let's create your account! What is your *first name*?",
          );
          return;
        }
        await sendText(
          phone,
          "Please reply with *1* to Login or *2* to Register.\n\n" +
            WELCOME_SCREEN,
        );
        return;
      }

      // ─── LOGIN: COLLECT EMAIL ──────────────────────────────────────────────
      case "AWAIT_LOGIN_EMAIL_INPUT": {
        if (!input.includes("@")) {
          await sendText(phone, "⚠️ Please enter a valid email address:");
          return;
        }
        session.tempEmail = input.toLowerCase();
        session.state = "AWAIT_LOGIN_PASSWORD";
        saveSession(phone, session);
        await sendText(phone, "Please enter your password:");
        return;
      }

      // ─── LOGIN: COLLECT PASSWORD ───────────────────────────────────────────
      case "AWAIT_LOGIN_PASSWORD": {
        if (!session.tempEmail) {
          session.state = "AWAIT_LOGIN_EMAIL";
          saveSession(phone, session);
          await sendText(
            phone,
            "Session expired. Let's start over:\n\n" + WELCOME_SCREEN,
          );
          return;
        }
        await sendText(phone, "⏳ Logging you in...");
        try {
          const loginRes = await api.login(session.tempEmail, input);
          session.token = loginRes.token;
          session.state = "MENU";
          session.tempEmail = undefined;
          saveSession(phone, session);
          await sendText(
            phone,
            `✅ Login successful! Welcome back, *${loginRes.firstName}*!\n\n` +
              MAIN_MENU,
          );
        } catch (err) {
          const errMsg = api.safeApiError(err);
          if (errMsg.toLowerCase().includes("not verified")) {
            session.unverifiedEmail = session.tempEmail;
            session.tempEmail = undefined;
            session.state = "AWAIT_VERIFY_RESEND";
            saveSession(phone, session);
            await sendText(
              phone,
              `⚠️ Your email is not verified.\n\nReply *resend* to resend the verification email, or *back* to return to the welcome screen.`,
            );
            return;
          }
          session.tempEmail = undefined;
          session.state = "AWAIT_LOGIN_EMAIL";
          saveSession(phone, session);
          await sendText(
            phone,
            `❌ Login failed: ${errMsg}\n\nPlease try again:\n\n` +
              WELCOME_SCREEN,
          );
        }
        return;
      }

      // ─── RESEND VERIFICATION ───────────────────────────────────────────────
      case "AWAIT_VERIFY_RESEND": {
        if (input.toLowerCase() === "resend") {
          try {
            await api.resendVerification(session.unverifiedEmail);
            await sendText(
              phone,
              `✅ Verification email resent to *${session.unverifiedEmail}*.\n\nCheck your inbox, click the link, then come back and log in.\n\n` +
                WELCOME_SCREEN,
            );
          } catch (err) {
            await sendText(
              phone,
              `❌ Could not resend: ${api.safeApiError(err)}\n\n` +
                WELCOME_SCREEN,
            );
          }
        } else {
          await sendText(phone, WELCOME_SCREEN);
        }
        session.unverifiedEmail = undefined;
        session.state = "AWAIT_LOGIN_EMAIL";
        saveSession(phone, session);
        return;
      }

      // ─── REGISTRATION FLOW ─────────────────────────────────────────────────
      case "REGISTER_FIRSTNAME": {
        if (!input || input.length < 2) {
          await sendText(phone, "Please enter a valid first name:");
          return;
        }
        session.reg.firstName = input;
        session.state = "REGISTER_LASTNAME";
        saveSession(phone, session);
        await sendText(phone, "What is your *last name*?");
        return;
      }

      case "REGISTER_LASTNAME": {
        if (!input || input.length < 2) {
          await sendText(phone, "Please enter a valid last name:");
          return;
        }
        session.reg.lastName = input;
        session.state = "REGISTER_EMAIL";
        saveSession(phone, session);
        await sendText(phone, "What is your *email address*?");
        return;
      }

      case "REGISTER_EMAIL": {
        if (!input.includes("@")) {
          await sendText(phone, "⚠️ Please enter a valid email address:");
          return;
        }
        session.reg.email = input.toLowerCase();
        session.state = "REGISTER_PASSWORD";
        saveSession(phone, session);
        await sendText(
          phone,
          "Create a *password*:\n\n_(Min 8 characters, uppercase, lowercase, number, special character)_",
        );
        return;
      }

      case "REGISTER_PASSWORD": {
        if (input.length < 8) {
          await sendText(phone, "⚠️ Password must be at least 8 characters:");
          return;
        }
        session.reg.password = input;
        session.state = "REGISTER_CONFIRM_PASSWORD";
        saveSession(phone, session);
        await sendText(phone, "Please *confirm your password*:");
        return;
      }

      case "REGISTER_CONFIRM_PASSWORD": {
        if (input !== session.reg.password) {
          await sendText(
            phone,
            "⚠️ Passwords do not match. Enter your password again:",
          );
          session.state = "REGISTER_PASSWORD";
          saveSession(phone, session);
          return;
        }
        await sendText(phone, "⏳ Creating your account...");
        try {
          await api.register(session.reg);
          const regEmail = session.reg.email;
          const regName = session.reg.firstName;
          session.reg = undefined;
          session.state = "AWAIT_LOGIN_EMAIL";
          saveSession(phone, session);
          await sendText(
            phone,
            `✅ Account created for *${regName}*! 🎉\n\n📧 Verification email sent to *${regEmail}*.\n\nClick the link to verify, then come back and login.\n\n` +
              WELCOME_SCREEN,
          );
        } catch (err) {
          session.reg = undefined;
          session.state = "AWAIT_LOGIN_EMAIL";
          saveSession(phone, session);
          await sendText(
            phone,
            `❌ Registration failed: ${api.safeApiError(err)}\n\n` +
              WELCOME_SCREEN,
          );
        }
        return;
      }

      // ─── MAIN MENU ─────────────────────────────────────────────────────────
      case "MENU": {
        if (!session.token) {
          clearSession(phone);
          await sendText(
            phone,
            "Your session has expired.\n\n" + WELCOME_SCREEN,
          );
          return;
        }

        switch (input) {
          case "1": {
            await sendText(phone, "⏳ Fetching your balances...");
            try {
              const balances = await api.getDashboardBalances(session.token);
              const balanceList = balances.data;
              if (!balanceList || balanceList.length === 0) {
                await sendText(
                  phone,
                  "💰 No wallet balances found.\n\n" + MAIN_MENU,
                );
                return;
              }
              const lines = balanceList.map((b) =>
                b.error
                  ? `• ${b.currency}: Unavailable`
                  : `• *${b.currency}*: ${formatAmount(b.balance.total)}`,
              );
              await sendText(
                phone,
                `💰 *Your Wallet Balances*\n\n${lines.join("\n")}\n\n${MAIN_MENU}`,
              );
            } catch (err) {
              await sendText(
                phone,
                `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
              );
            }
            break;
          }

          case "2": {
            session.txnPage = 1;
            saveSession(phone, session);
            await sendText(phone, "⏳ Fetching your recent transactions...");
            try {
              const data = await api.getMyTransactions(session.token, {
                page: 1,
                limit: 5,
              });
              const txns =
                data.transactions || (data.data && data.data.transactions);
              const totalPages = data.totalPages || 1;
              if (!txns || txns.length === 0) {
                await sendText(
                  phone,
                  "📄 No transactions found yet.\n\n" + MAIN_MENU,
                );
                return;
              }
              const lines = txns.map((t, i) => {
                const s =
                  t.status === "COMPLETED"
                    ? "Completed"
                    : t.status === "PENDING"
                      ? "Pending"
                      : "Failed";
                return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
              });
              let message = `📄 *Recent Transactions (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
              if (totalPages > 1) message += "Reply *next* to see more.\n\n";
              message += MAIN_MENU;
              await sendText(phone, message);
              session.state = totalPages > 1 ? "TXN_PAGINATION" : "MENU";
              session.txnTotalPages = totalPages;
              saveSession(phone, session);
            } catch (err) {
              await sendText(
                phone,
                `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
              );
            }
            break;
          }

          case "3": {
            session.orderPage = 1;
            saveSession(phone, session);
            await sendText(phone, "⏳ Fetching your orders...");
            try {
              const data = await api.getMyOrders(session.token, 1, 5);
              const trades = data.trades || [];
              const total = data.total || 0;
              const pageSize = data.pageSize || 5;
              const totalPages = Math.ceil(total / pageSize) || 1;
              if (!trades || trades.length === 0) {
                await sendText(phone, "🔄 You have no orders.\n\n" + MAIN_MENU);
                return;
              }
              const lines = trades.map((o, i) => {
                const s =
                  o.status === "COMPLETED"
                    ? "Completed"
                    : o.status === "PENDING"
                      ? "Pending"
                      : o.status === "DISPUTED" ||
                          o.status === "DISPUTE_PENDING"
                        ? "Dispute"
                        : o.status === "CANCELLED_REVERSED"
                          ? "Cancelled"
                          : o.status || "Unknown";
                return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
              });
              let message = `🔄 *My Recent Orders (Page 1/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
              if (totalPages > 1)
                message += "Reply *next* to see more orders.\n\n";
              message += MAIN_MENU;
              await sendText(phone, message);
              session.state = totalPages > 1 ? "ORDER_PAGINATION" : "MENU";
              session.orderTotalPages = totalPages;
              saveSession(phone, session);
            } catch (err) {
              await sendText(
                phone,
                `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
              );
            }
            break;
          }

          case "4": {
            // ── P2P: Step 1 — show pair selector ─────────────────────────────
            const P2P_PAIRS = [
              "USDC → NGN",
              "GHS → USDC",
              "GHS → NGN",
              "XAF → USDC",
              "XAF → NGN",
              "XOF → USDC",
              "XOF → NGN",
              "RMB → USDC",
              "RMB → NGN",
            ];
            session.p2p = { pairs: P2P_PAIRS };
            session.state = "P2P_SELECT_PAIR";
            saveSession(phone, session);
            let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
            P2P_PAIRS.forEach((p, i) => {
              pairMsg += `${i + 1}. ${p}\n`;
            });
            pairMsg +=
              "\nReply with a number (1–9), or *0* to go back to the main menu.";
            await sendText(phone, pairMsg);
            break;
          }

          case "5": {
            await sendText(phone, "⏳ Fetching your profile...");
            try {
              const profileRes = await api.getProfile(session.token);
              const profile =
                profileRes && profileRes.data ? profileRes.data : profileRes;
              await sendText(
                phone,
                `👤 *My Profile*\n\nName: ${profile.firstName} ${profile.lastName}\nEmail: ${profile.email}\nKYC Status: ${profile.kycStatus || "Not submitted"}\n\n${MAIN_MENU}`,
              );
            } catch (err) {
              await sendText(
                phone,
                `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
              );
            }
            break;
          }

          case "6": {
            await sendText(
              phone,
              "🔗 To complete your KYC verification, please visit our website:\n\nhttps://www.usefinstack.co/dashboard/settings\n\nIf you are asked to log in, please do so. After login, click ‘Settings’ to complete your KYC. Once completed, return here to continue using the bot.",
            );
            break;
          }

          case "7": {
            session.state = "DEPOSIT_SELECT_METHOD";
            saveSession(phone, session);
            await sendText(
              phone,
              `💵 *Deposit Funds*\n\nHow would you like to deposit?\n\n` +
                `1️⃣  Deposit with Naira — bank transfer to your dedicated NGN account\n` +
                `2️⃣  Deposit Crypto — send USDC or CNGN to your wallet address\n\n` +
                `Reply *1* or *2*, or *0* to go back.`,
            );
            break;
          }

          case "8": {
            session.state = "WITHDRAW_TYPE";
            saveSession(phone, session);
            await sendText(
              phone,
              "� Reply with *fiat* for bank withdrawal or *crypto* for crypto withdrawal:",
            );
            break;
          }

          case "0": {
            clearSession(phone);
            await sendText(
              phone,
              "👋 Logged out successfully.\n\n" + WELCOME_SCREEN,
            );
            break;
          }

          default: {
            await sendText(phone, `⚠️ Invalid option.\n\n${MAIN_MENU}`);
          }
        }
        break;
      }

      // ─── ADS PAGINATION: redirect legacy state into new P2P flow ──────────
      case "ADS_PAGINATION": {
        // Old state — redirect to new P2P entry
        session.state = "MENU";
        session.adsAll = undefined;
        session.adsPage = undefined;
        saveSession(phone, session);
        await sendText(
          phone,
          `Please reply with *4* to open the P2P Marketplace.\n\n${MAIN_MENU}`,
        );
        return;
      }

      // ─────────────────────────────────────────────────────────────────────────
      // P2P MARKETPLACE FLOW (mirrors Telegram bot)
      //
      // States:
      //   P2P_SELECT_PAIR     — pick currency pair from numbered list
      //   P2P_SELECT_TYPE     — BUY or SELL
      //   P2P_SELECT_AD       — browse + paginate filtered ads, pick one
      //   P2P_CONFIRM_AD      — review selected ad, type "confirm"
      //   P2P_ENTER_AMOUNT    — enter fiat amount (validated against min/max)
      //   P2P_PAYMENT_METHOD  — SELL only: bank or Alipay
      //   P2P_PAYMENT_DETAILS — SELL only: collect bank or Alipay details
      //   P2P_ACTIVE_TRADE    — trade management: paid/received/status/cancel/dispute + OTP
      // ─────────────────────────────────────────────────────────────────────────

      case "P2P_SELECT_PAIR": {
        const P2P_PAIRS = [
          "USDC → NGN",
          "GHS → USDC",
          "GHS → NGN",
          "XAF → USDC",
          "XAF → NGN",
          "XOF → USDC",
          "XOF → NGN",
          "RMB → USDC",
          "RMB → NGN",
        ];

        if (input === "0") {
          session.state = "MENU";
          session.p2p = undefined;
          saveSession(phone, session);
          await sendText(phone, MAIN_MENU);
          return;
        }
        const pairIdx = parseInt(input, 10) - 1;
        if (isNaN(pairIdx) || pairIdx < 0 || pairIdx >= P2P_PAIRS.length) {
          await sendText(
            phone,
            `⚠️ Please reply with a number between 1 and ${P2P_PAIRS.length}, or *0* to go back.`,
          );
          return;
        }
        const selectedPair = P2P_PAIRS[pairIdx];
        const [pFrom, pTo] = selectedPair.split("→").map((s) => s.trim());
        session.p2p.selectedPair = selectedPair;
        session.p2p.pairFrom = pFrom;
        session.p2p.pairTo = pTo;
        session.state = "P2P_SELECT_TYPE";
        saveSession(phone, session);
        const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
        const dTo = pTo === "CNGN" ? "NGN" : pTo;
        await sendText(
          phone,
          `💱 *${dFrom} → ${dTo}*\n\n` +
            `What do you want to do?\n\n` +
            `1️⃣  BUY ${dTo} (pay with ${dFrom})\n` +
            `2️⃣  SELL ${dTo} (receive ${dFrom})\n\n` +
            `Reply *1* or *2*, or *0* to go back.`,
        );
        return;
      }

      case "P2P_SELECT_TYPE": {
        if (input === "0") {
          session.state = "P2P_SELECT_PAIR";
          saveSession(phone, session);
          const P2P_PAIRS = [
            "USDC → NGN",
            "GHS → USDC",
            "GHS → NGN",
            "XAF → USDC",
            "XAF → NGN",
            "XOF → USDC",
            "XOF → NGN",
            "RMB → USDC",
            "RMB → NGN",
          ];
          let pairMsg = "💱 *P2P Marketplace*\n\nSelect a currency pair:\n\n";
          P2P_PAIRS.forEach((p, i) => {
            pairMsg += `${i + 1}. ${p}\n`;
          });
          pairMsg +=
            "\nReply with a number (1–9), or *0* to go back to the main menu.";
          await sendText(phone, pairMsg);
          return;
        }
        if (input !== "1" && input !== "2") {
          await sendText(
            phone,
            "Please reply *1* to BUY or *2* to SELL, or *0* to go back.",
          );
          return;
        }
        const userIntent = input === "1" ? "BUY" : "SELL";
        // If user BUYs → show SELL ads from merchants; if user SELLs → show BUY ads
        const adTypeToShow = userIntent === "BUY" ? "SELL" : "BUY";
        session.p2p.userIntent = userIntent;
        session.p2p.adTypeToShow = adTypeToShow;
        saveSession(phone, session);

        await sendText(phone, "🔄 Loading available ads...");

        // pairFrom = the fiat currency (XAF, GHS, RMB, XOF, GHS, USDC)
        // pairTo   = the asset/crypto (CNGN, USDC)
        // Backend stores: asset=CNGN/USDC, fiat=XAF/GHS/etc
        // NGN is stored as CNGN in the backend
        const pFrom = session.p2p.pairFrom; // e.g. "XAF"
        const pTo = session.p2p.pairTo; // e.g. "NGN"
        function toBackend(c) {
          return c === "NGN" ? "CNGN" : c;
        }
        const backendAsset = toBackend(pTo); // CNGN
        const backendFiat = toBackend(pFrom); // XAF

        let ads = [];
        try {
          const response = await api.getMarketplaceAds({
            asset: backendAsset,
            fiat: backendFiat,
            type: adTypeToShow,
            limit: 100,
            page: 1,
          });
          const rawAds = Array.isArray(response)
            ? response
            : Array.isArray(response?.data)
              ? response.data
              : Array.isArray(response?.data?.data)
                ? response.data.data
                : Array.isArray(response?.ads)
                  ? response.ads
                  : Array.isArray(response?.results)
                    ? response.results
                    : [];

          // Client-side filter: API may return unfiltered results, so enforce match here
          ads = rawAds.filter((ad) => {
            const adAsset = (ad.asset || "").toUpperCase();
            const adFiat = (ad.fiat || "").toUpperCase();
            const adType = (ad.type || "").toUpperCase();
            return (
              adAsset === backendAsset.toUpperCase() &&
              adFiat === backendFiat.toUpperCase() &&
              adType === adTypeToShow.toUpperCase()
            );
          });

          console.log(
            `[P2P] Pair ${pFrom}→${pTo} | adType=${adTypeToShow} | raw=${rawAds.length} | filtered=${ads.length}`,
          );
        } catch (err) {
          await sendText(
            phone,
            `❌ Could not load ads: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
          );
          session.state = "MENU";
          session.p2p = undefined;
          saveSession(phone, session);
          return;
        }

        const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
        const dTo = pTo === "CNGN" ? "NGN" : pTo;

        if (!ads || ads.length === 0) {
          await sendText(
            phone,
            `😕 No ${userIntent} ads available for ${dFrom} → ${dTo} right now.\n\n` +
              `Reply *0* to go back.`,
          );
          session.state = "P2P_SELECT_TYPE";
          saveSession(phone, session);
          return;
        }

        session.p2p.filteredAds = ads;
        session.p2p.adsPage = 1;
        saveSession(phone, session);

        const PAGE_SIZE = 5;
        const totalPages = Math.ceil(ads.length / PAGE_SIZE);
        const pageAds = ads.slice(0, PAGE_SIZE);

        // ad.price always = "how much fiat (dFrom) per 1 asset unit (dTo/CNGN)"
        // So correct display is always: "1 {dTo} = {price} {dFrom}"
        function p2pFmt(ad, globalIdx) {
          function pf(v) {
            return v.find((x) => x !== undefined && x !== null && x !== "");
          }
          const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
          const rl =
            rv && isFinite(Number(rv)) && Number(rv) > 0
              ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
              : "Rate: N/A";
          const minA =
            pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
          const maxA =
            pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
          const uo = ad.userId || ad.merchant || ad.user || ad.owner;
          const mer =
            (typeof uo === "object"
              ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
                uo.username
              : null) || "Merchant";
          const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
          const payType =
            (ad.paymentMethods || []).join(", ") ||
            ad.paymentDetails?.type ||
            "—";
          return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
        }

        const lines = pageAds.map((ad, i) => p2pFmt(ad, i));
        let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
        msg += lines.join("\n\n");
        msg += `\n\nReply with the *ad number* to select it.`;
        if (totalPages > 1) msg += " Reply *next* for more ads.";
        msg += " Reply *0* to go back.";
        await sendText(phone, msg);
        session.state = "P2P_SELECT_AD";
        saveSession(phone, session);
        return;
      }

      case "P2P_SELECT_AD": {
        const t = input.trim().toLowerCase();
        const filteredAds = session.p2p.filteredAds || [];
        const PAGE_SIZE = 5;
        const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
        const pFrom = session.p2p.pairFrom;
        const pTo = session.p2p.pairTo;
        const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
        const dTo = pTo === "CNGN" ? "NGN" : pTo;
        const userIntent = session.p2p.userIntent;

        function p2pFmt2(ad, globalIdx) {
          function pf(v) {
            return v.find((x) => x !== undefined && x !== null && x !== "");
          }
          const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
          const rl =
            rv && isFinite(Number(rv)) && Number(rv) > 0
              ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
              : "Rate: N/A";
          const minA =
            pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
          const maxA =
            pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
          const uo = ad.userId || ad.merchant || ad.user || ad.owner;
          const mer =
            (typeof uo === "object"
              ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
                uo.username
              : null) || "Merchant";
          const avail = ad.availableAmount || ad.amount || ad.balance || "N/A";
          const payType =
            (ad.paymentMethods || []).join(", ") ||
            ad.paymentDetails?.type ||
            "—";
          return `${globalIdx + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${payType}`;
        }

        if (t === "0") {
          session.state = "P2P_SELECT_TYPE";
          saveSession(phone, session);
          await sendText(
            phone,
            `What do you want to do?\n\n1️⃣  BUY ${dTo}\n2️⃣  SELL ${dTo}\n\nReply *1* or *2*, or *0* to go back.`,
          );
          return;
        }

        if (t === "next") {
          const newPage = Math.min((session.p2p.adsPage || 1) + 1, totalPages);
          session.p2p.adsPage = newPage;
          saveSession(phone, session);
          const start = (newPage - 1) * PAGE_SIZE;
          const pageAds = filteredAds.slice(start, start + PAGE_SIZE);
          const lines = pageAds.map((ad, i) => p2pFmt2(ad, start + i));
          let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page ${newPage}/${totalPages})\n\n`;
          msg += lines.join("\n\n");
          msg += `\n\nReply with the ad number to select it.`;
          if (newPage < totalPages) msg += " Reply *next* for more.";
          msg += " Reply *0* to go back.";
          await sendText(phone, msg);
          return;
        }

        const adIdx = parseInt(t, 10) - 1;
        if (isNaN(adIdx) || adIdx < 0 || adIdx >= filteredAds.length) {
          await sendText(
            phone,
            `⚠️ Please reply with an ad number between 1 and ${filteredAds.length}, *next* for more, or *0* to go back.`,
          );
          return;
        }

        const selectedAd = filteredAds[adIdx];
        session.p2p.selectedAd = selectedAd;
        saveSession(phone, session);

        function pf3(v) {
          return v.find((x) => x !== undefined && x !== null && x !== "");
        }
        const rv = pf3([
          selectedAd.price,
          selectedAd.rate,
          selectedAd.unitPrice,
          selectedAd.amountPerUnit,
        ]);
        const rateDisplay =
          rv && isFinite(Number(rv)) && Number(rv) > 0
            ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
            : "N/A";
        const minA =
          pf3([
            selectedAd.minLimit,
            selectedAd.minAmount,
            selectedAd.min,
            selectedAd.minimum,
          ]) || "N/A";
        const maxA =
          pf3([
            selectedAd.maxLimit,
            selectedAd.maxAmount,
            selectedAd.max,
            selectedAd.maximum,
          ]) || "N/A";
        const uo =
          selectedAd.userId ||
          selectedAd.merchant ||
          selectedAd.user ||
          selectedAd.owner;
        const merchantName =
          (typeof uo === "object"
            ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() || uo.username
            : null) || "Merchant";
        const payType =
          selectedAd.paymentDetails?.type ||
          (selectedAd.paymentMethods || []).join("/") ||
          "—";
        const dirLine =
          userIntent === "BUY"
            ? `You will *pay ${dFrom}* and receive *${dTo}*.`
            : `You will *sell ${dTo}* and receive *${dFrom}*.`;

        await sendText(
          phone,
          `✅ *Ad Selected*\n\n` +
            `Rate: ${rateDisplay}\n` +
            `Merchant: ${merchantName}\n` +
            `Trade limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n` +
            `Payment method: ${payType}\n` +
            `${dirLine}\n\n` +
            `Reply *confirm* to continue or *0* to go back.`,
        );
        session.state = "P2P_CONFIRM_AD";
        saveSession(phone, session);
        return;
      }

      case "P2P_CONFIRM_AD": {
        const t = input.trim().toLowerCase();
        if (t === "0") {
          session.state = "P2P_SELECT_AD";
          session.p2p.selectedAd = undefined;
          session.p2p.adsPage = 1;
          saveSession(phone, session);
          const filteredAds = session.p2p.filteredAds || [];
          const PAGE_SIZE = 5;
          const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);
          const pFrom = session.p2p.pairFrom;
          const pTo = session.p2p.pairTo;
          const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
          const dTo = pTo === "CNGN" ? "NGN" : pTo;
          const userIntent = session.p2p.userIntent;
          const pageAds = filteredAds.slice(0, PAGE_SIZE);
          function pf(v) {
            return v.find((x) => x !== undefined && x !== null && x !== "");
          }
          const lines = pageAds.map((ad, i) => {
            const rv = pf([ad.price, ad.rate, ad.unitPrice, ad.amountPerUnit]);
            const rl =
              rv && isFinite(Number(rv)) && Number(rv) > 0
                ? `Rate: 1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
                : "Rate: N/A";
            const minA =
              pf([ad.minLimit, ad.minAmount, ad.min, ad.minimum]) || "N/A";
            const maxA =
              pf([ad.maxLimit, ad.maxAmount, ad.max, ad.maximum]) || "N/A";
            const uo = ad.userId || ad.merchant || ad.user || ad.owner;
            const mer =
              (typeof uo === "object"
                ? `${uo.firstName || ""} ${uo.lastName || ""}`.trim() ||
                  uo.username
                : null) || "Merchant";
            const avail =
              ad.availableAmount || ad.amount || ad.balance || "N/A";
            const pt =
              (ad.paymentMethods || []).join(", ") ||
              ad.paymentDetails?.type ||
              "—";
            return `${i + 1}. ${rl}\n   Merchant: ${mer}\n   Available: ${avail} ${dTo}\n   Limit: ${Number(minA).toLocaleString()} – ${Number(maxA).toLocaleString()} ${dFrom}\n   Payment: ${pt}`;
          });
          let msg = `💱 *${userIntent} Ads — ${dFrom} → ${dTo}* (Page 1/${totalPages})\n\n`;
          msg += lines.join("\n\n");
          msg += `\n\nReply with the ad number to select it.`;
          if (totalPages > 1) msg += " Reply *next* for more ads.";
          msg += " Reply *0* to go back.";
          await sendText(phone, msg);
          return;
        }
        if (t !== "confirm") {
          await sendText(
            phone,
            "Reply *confirm* to continue with this ad, or *0* to go back.",
          );
          return;
        }

        // Prompt for amount
        const selectedAd = session.p2p.selectedAd;
        const pFrom = session.p2p.pairFrom;
        const pTo = session.p2p.pairTo;
        const dFrom = pFrom === "CNGN" ? "NGN" : pFrom;
        const dTo = pTo === "CNGN" ? "NGN" : pTo;
        const userIntent = session.p2p.userIntent;
        function pf2(v) {
          return v.find((x) => x !== undefined && x !== null && x !== "");
        }
        const rv = pf2([
          selectedAd.price,
          selectedAd.rate,
          selectedAd.unitPrice,
          selectedAd.amountPerUnit,
        ]);
        const rateDisplay =
          rv && isFinite(Number(rv)) && Number(rv) > 0
            ? `1 ${dFrom} = ${Number(rv).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${dTo}`
            : "N/A";
        const minA =
          pf2([
            selectedAd.minLimit,
            selectedAd.minAmount,
            selectedAd.min,
            selectedAd.minimum,
          ]) || "N/A";
        const maxA =
          pf2([
            selectedAd.maxLimit,
            selectedAd.maxAmount,
            selectedAd.max,
            selectedAd.maximum,
          ]) || "N/A";

        let prompt =
          userIntent === "BUY"
            ? `💸 *How much ${dFrom} do you want to spend to buy ${dTo}?*\n`
            : `💸 *How much ${dFrom} do you want to receive by selling ${dTo}?*\n`;
        prompt += `Rate: ${rateDisplay}\n`;
        prompt += `Enter an amount between *${Number(minA).toLocaleString()}* and *${Number(maxA).toLocaleString()}* ${dFrom}.`;
        await sendText(phone, prompt);
        session.state = "P2P_ENTER_AMOUNT";
        saveSession(phone, session);
        return;
      }

      case "P2P_ENTER_AMOUNT": {
        const amount = parseFloat(input.replace(/,/g, ""));
        if (!isFinite(amount) || amount <= 0) {
          await sendText(
            phone,
            "❌ Invalid amount. Please enter a valid number.",
          );
          return;
        }
        const selectedAd = session.p2p.selectedAd;
        function pf3(v) {
          return v.find((x) => x !== undefined && x !== null && x !== "");
        }
        const minA = Number(
          pf3([
            selectedAd.minAmount,
            selectedAd.min,
            selectedAd.minimum,
            selectedAd.minLimit,
          ]),
        );
        const maxA = Number(
          pf3([
            selectedAd.maxAmount,
            selectedAd.max,
            selectedAd.maximum,
            selectedAd.maxLimit,
          ]),
        );
        if (isFinite(minA) && amount < minA) {
          await sendText(
            phone,
            `❌ Amount is below the minimum (${minA.toLocaleString()}). Please enter a higher amount.`,
          );
          return;
        }
        if (isFinite(maxA) && amount > maxA) {
          await sendText(
            phone,
            `❌ Amount is above the maximum (${maxA.toLocaleString()}). Please enter a lower amount.`,
          );
          return;
        }
        session.p2p.amountSource = amount;

        const userIntent = (session.p2p.userIntent || "").toUpperCase();
        const adType = (selectedAd.type || "").toUpperCase();
        let tradeType;
        if (userIntent === "BUY" && adType === "SELL") tradeType = "BUY";
        else if (userIntent === "SELL" && adType === "BUY") tradeType = "SELL";
        else tradeType = userIntent;
        session.p2p.tradeType = tradeType;
        saveSession(phone, session);

        if (tradeType === "SELL") {
          const fiatLabel =
            session.p2p.pairFrom === "CNGN" ? "NGN" : session.p2p.pairFrom;
          await sendText(
            phone,
            `💳 *How would you like to receive your ${fiatLabel} payment?*\n\n` +
              `1️⃣  Bank Transfer\n` +
              `2️⃣  Alipay\n\n` +
              `Reply *1* or *2*.`,
          );
          session.state = "P2P_PAYMENT_METHOD";
          saveSession(phone, session);
          return;
        }

        // BUY — initiate trade immediately (no payment details from user needed)
        return await _p2pInitiateTrade(
          phone,
          session,
          sendText,
          sendImage,
          api,
          saveSession,
        );
      }

      case "P2P_PAYMENT_METHOD": {
        const P2P_BANKS = [
          { name: "Access Bank", code: "ABNGNGLA" },
          { name: "Diamond Bank", code: "DBLNNGLA" },
          { name: "Fidelity Bank", code: "FIDTNGLA" },
          { name: "FCMB", code: "FCMBNGLA" },
          { name: "First Bank Of Nigeria", code: "FBNINGLA" },
          { name: "Guaranty Trust Bank", code: "GTBINGLA" },
          { name: "Polaris Bank", code: "PRDTNGLA" },
          { name: "Union Bank", code: "UBNINGLA" },
          { name: "United Bank for Africa", code: "UNAFNGLA" },
          { name: "Zenith Bank", code: "ZEIBNGLA" },
          { name: "Wema Bank", code: "WEMANGLA" },
          { name: "Kuda Microfinance Bank", code: "KUDANGPC" },
          { name: "OPay", code: "OPAYNGPC" },
          { name: "PalmPay", code: "PALMNGPC" },
          { name: "Moniepoint MFB", code: "MONINGPC" },
          { name: "Stanbic IBTC Bank", code: "SBICNGLA" },
          { name: "Sterling Bank", code: "NAMENGLA" },
          { name: "Ecobank Bank", code: "ECOCNGLA" },
          { name: "Heritage Bank", code: "HBCLNGLA" },
          { name: "Keystone Bank", code: "PLNINGLA" },
          { name: "Unity Bank", code: "ICITNGLA" },
          { name: "Jaiz Bank", code: "JAIZNGLA" },
          { name: "Safe Haven MFB", code: "SAHVNGPC" },
          { name: "Citibank", code: "CITINGLA" },
          { name: "Standard Chartered Bank", code: "SCBLNGLA" },
          { name: "Suntrust Bank", code: "SUTGNGLA" },
          { name: "Providus Bank", code: "PROVNGLA" },
        ];
        session.p2p._banks = P2P_BANKS; // store for use in PAYMENT_DETAILS step

        if (input === "1") {
          session.p2p.paymentMethodType = "BANK";
          session.state = "P2P_PAYMENT_DETAILS";
          saveSession(phone, session);
          await sendText(
            phone,
            `🏦 *Bank Details*\n\n` +
              `Enter your bank details in this exact format:\n` +
              `*Bank Name, Account Name, Account Number*\n\n` +
              `Example: Access Bank, John Doe, 0123456789`,
          );
          return;
        }
        if (input === "2") {
          session.p2p.paymentMethodType = "ALIPAY";
          session.p2p.alipayStep = "NAME_EMAIL";
          session.state = "P2P_PAYMENT_DETAILS";
          saveSession(phone, session);
          await sendText(
            phone,
            `🇨🇳 *Alipay Details*\n\n` +
              `Enter your Alipay account name and email separated by a comma.\n\n` +
              `Format: *Account Name, Email*\n` +
              `Example: John Doe, john@example.com`,
          );
          return;
        }
        await sendText(
          phone,
          "Please reply *1* for Bank Transfer or *2* for Alipay.",
        );
        return;
      }

      case "P2P_PAYMENT_DETAILS": {
        const P2P_BANKS = session.p2p._banks || [];

        if (session.p2p.paymentMethodType === "BANK") {
          const parts = input.split(",").map((s) => s.trim());
          if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
            await sendText(
              phone,
              "❌ Please provide all three details separated by commas.\n\n" +
                "Format: *Bank Name, Account Name, Account Number*\n" +
                "Example: Access Bank, John Doe, 0123456789",
            );
            return;
          }
          const [bankName, accountName, accountNumber] = parts;
          const norm = bankName.trim().toLowerCase();
          const bank = P2P_BANKS.find((b) => {
            const bn = b.name.trim().toLowerCase();
            return bn === norm || bn.includes(norm) || norm.includes(bn);
          });
          if (!bank) {
            const bankList = P2P_BANKS.map((b) => b.name).join(", ");
            await sendText(
              phone,
              `❌ Bank not recognised.\n\nSupported banks:\n${bankList}\n\nPlease try again.`,
            );
            return;
          }
          session.p2p.paymentDetails = {
            bankName: bank.name,
            accountName,
            accountNumber,
            bankCode: bank.code,
            country: "NG",
            type: "BANK",
          };
          saveSession(phone, session);
          return await _p2pInitiateTrade(
            phone,
            session,
            sendText,
            sendImage,
            api,
            saveSession,
          );
        }

        if (session.p2p.paymentMethodType === "ALIPAY") {
          if (session.p2p.alipayStep === "NAME_EMAIL") {
            const parts = input.split(",").map((s) => s.trim());
            if (parts.length < 2 || !parts[0] || !parts[1]) {
              await sendText(
                phone,
                "❌ Please provide both details separated by a comma.\n" +
                  "Format: *Account Name, Email*",
              );
              return;
            }
            session.p2p.alipayAccountName = parts[0];
            session.p2p.alipayEmail = parts[1];
            session.p2p.alipayStep = "QR_TEXT";
            saveSession(phone, session);
            await sendText(
              phone,
              `✅ Got it!\n\n📸 *Send your Alipay QR barcode image now.*\n\nYou can:\n• Send the barcode as a *photo* directly in this chat\n• Or paste the image *URL*\n• Or type *skip* to continue without one.`,
            );
            return;
          }
          if (session.p2p.alipayStep === "QR_TEXT") {
            let qrUrl = "";
            if (input.trim().toLowerCase() === "skip") {
              qrUrl = "";
            } else if (input.trim() === "__IMAGE__" && mediaId) {
              // User sent a WhatsApp photo — download and upload to Cloudinary
              await sendText(
                phone,
                "⏳ Processing your QR image, please wait...",
              );
              try {
                const { buffer, mimeType } = await downloadMedia(mediaId);
                qrUrl = await uploadToStorage(buffer, mimeType);
                console.log("[BOT] Alipay QR uploaded to Cloudinary:", qrUrl);
              } catch (err) {
                console.error(
                  "[BOT] Failed to upload Alipay QR image:",
                  err?.message || err,
                );
                await sendText(
                  phone,
                  "⚠️ Could not process your QR image. Continuing without it.",
                );
                qrUrl = "";
              }
            } else {
              // User pasted a direct URL
              qrUrl = input.trim();
            }
            session.p2p.paymentDetails = {
              alipayAccountName: session.p2p.alipayAccountName,
              alipayEmail: session.p2p.alipayEmail,
              alipayQrImage: qrUrl,
              country: "CN",
              type: "ALIPAY",
            };
            saveSession(phone, session);
            return await _p2pInitiateTrade(
              phone,
              session,
              sendText,
              sendImage,
              api,
              saveSession,
            );
          }
        }

        await sendText(
          phone,
          "Unexpected state. Returning to menu.\n\n" + MAIN_MENU,
        );
        session.state = "MENU";
        session.p2p = undefined;
        saveSession(phone, session);
        return;
      }

      case "P2P_ACTIVE_TRADE": {
        const cmd = input.trim().toLowerCase();
        const ref = session.p2p && session.p2p.tradeReference;
        const tradeType = (session.p2p && session.p2p.tradeType) || "BUY";

        // ── OTP input for SELL crypto release ──────────────────────────────
        if (session.p2p && session.p2p.awaitingOtp) {
          if (!/^[0-9]{6}$/.test(input.trim())) {
            await sendText(
              phone,
              "❌ Please enter the 6-digit OTP sent to your email.",
            );
            return;
          }
          await sendText(phone, "⏳ Releasing your crypto...");
          try {
            await api.confirmAndReleaseCrypto(session.token, ref, {
              otpCode: input.trim(),
            });
            await sendText(
              phone,
              `✅ *Crypto released successfully!*\n\nTrade complete.\nReference: ${ref}\n\nThank you for trading on Finstack!\n\n` +
                MAIN_MENU,
            );
            session.state = "MENU";
            session.p2p = undefined;
            saveSession(phone, session);
          } catch (err) {
            await sendText(
              phone,
              `❌ ${api.safeApiError(err)}\n\nPlease check the OTP and try again, or type *dispute* to open a dispute.`,
            );
          }
          return;
        }

        // ── Exit commands — let user leave a completed/stuck trade ──────────
        if (["0", "menu", "done", "back", "exit"].includes(cmd)) {
          session.state = "MENU";
          session.p2p = undefined;
          saveSession(phone, session);
          await sendText(phone, `🏠 Returning to main menu.\n\n${MAIN_MENU}`);
          return;
        }

        // ── Trade status ────────────────────────────────────────────────────
        if (cmd === "status" || cmd === "view") {
          const FINAL_STATUSES = [
            "COMPLETED",
            "CANCELLED",
            "CANCELLED_REVERSED",
            "DISPUTED",
            "EXPIRED",
          ];
          let status = "Unknown";
          try {
            const resp = await api.getTradeDetails(session.token, ref);
            const trade = resp.data || resp.trade || resp;
            function pf(v) {
              return v.find((x) => x !== undefined && x !== null && x !== "");
            }
            status = trade.status || "Unknown";
            const crypto = (
              pf([trade.currencyTarget, trade.cryptoType, trade.asset]) ||
              "Crypto"
            ).replace("CNGN", "NGN");
            const amount =
              pf([
                trade.amountCrypto,
                trade.amountTarget,
                trade.cryptoAmount,
              ]) || "N/A";
            const fiatTotal = (
              Number(
                pf([trade.amountFiat, trade.fiatAmount, trade.amountSource]),
              ) || 0
            ).toLocaleString();
            const fiat = (
              trade.fiat ||
              trade.fiatCurrency ||
              trade.currencySource ||
              "Fiat"
            ).replace("CNGN", "NGN");
            await sendText(
              phone,
              `📋 *Trade Details*\n\n` +
                `Reference: ${ref}\n` +
                `Status: *${status}*\n` +
                `Crypto: ${amount} ${crypto}\n` +
                `Fiat Total: ${fiatTotal} ${fiat}`,
            );
          } catch (err) {
            await sendText(
              phone,
              "❌ Could not fetch trade details right now.",
            );
          }
          if (FINAL_STATUSES.includes(status.toUpperCase())) {
            await sendText(
              phone,
              `✅ This trade is *${status}* and no further action is needed.\n\n${MAIN_MENU}`,
            );
            session.state = "MENU";
            session.p2p = undefined;
            saveSession(phone, session);
          } else {
            await sendText(
              phone,
              _p2pTradeMenu(tradeType) +
                "\n\n_(Type *0* or *menu* to return to the main menu)_",
            );
          }
          return;
        }

        // ── BUY: buyer confirms they have sent payment ──────────────────────
        if (cmd === "paid" && tradeType === "BUY") {
          await sendText(phone, "⏳ Confirming your payment...");
          try {
            await api.confirmBuyerPayment(session.token, ref);
            await sendText(
              phone,
              `✅ *Payment confirmed!*\n\nThe merchant has been notified.\nReference: ${ref}\n\n` +
                `Please wait for the merchant to release your crypto.\n\n` +
                `Type *status* to check progress, *dispute* if there is an issue, or *0* to return to the main menu.`,
            );
          } catch (err) {
            await sendText(phone, `❌ ${api.safeApiError(err)}`);
            await sendText(phone, _p2pTradeMenu(tradeType));
          }
          return;
        }

        // ── SELL: user confirms they received fiat, triggers OTP ────────────
        if (cmd === "received" && tradeType === "SELL") {
          await sendText(phone, "⏳ Sending OTP to your email...");
          try {
            await api.initiateSettlementOTP(session.token, ref);
            await sendText(
              phone,
              `🔐 *Enter OTP to Release Crypto*\n\n` +
                `A 6-digit OTP has been sent to your email.\n\n` +
                `⚠️ Only proceed if you have confirmed the payment has arrived in your account!\n\n` +
                `Please type the 6-digit OTP:`,
            );
            session.p2p.awaitingOtp = true;
            saveSession(phone, session);
          } catch (err) {
            await sendText(
              phone,
              `❌ Could not send OTP: ${api.safeApiError(err)}`,
            );
            await sendText(phone, _p2pTradeMenu(tradeType));
          }
          return;
        }

        // ── Cancel trade ────────────────────────────────────────────────────
        if (cmd === "cancel") {
          await sendText(phone, "⏳ Cancelling trade...");
          try {
            await api.cancelTrade(session.token, ref);
            await sendText(
              phone,
              `✅ Trade cancelled.\nReference: ${ref}\n\n` + MAIN_MENU,
            );
            session.state = "MENU";
            session.p2p = undefined;
            saveSession(phone, session);
          } catch (err) {
            const errMsg = api.safeApiError(err);
            const isFinal =
              errMsg.toLowerCase().includes("final state") ||
              errMsg.toLowerCase().includes("completed") ||
              errMsg.toLowerCase().includes("already");
            if (isFinal) {
              await sendText(
                phone,
                `⚠️ This trade is already in a final state and cannot be cancelled.\n\n` +
                  `Type *status* to see the current state, or type *0* to return to the main menu.`,
              );
            } else {
              await sendText(phone, `❌ Could not cancel: ${errMsg}`);
              await sendText(
                phone,
                _p2pTradeMenu(tradeType) +
                  "\n\n_(Type *0* or *menu* to return to the main menu)_",
              );
            }
          }
          return;
        }

        // ── Open dispute ────────────────────────────────────────────────────
        if (cmd === "dispute") {
          await sendText(phone, "⏳ Opening dispute...");
          try {
            const client = require("axios").create({
              baseURL:
                process.env.FINSTACK_API_URL ||
                "https://api.usefinstack.co/api",
              headers: {
                Authorization: `Bearer ${session.token}`,
                "Content-Type": "application/json",
              },
            });
            await client.post(`/trade/${ref}/dispute`, {
              reason: "Raised via WhatsApp bot",
            });
            await sendText(
              phone,
              `✅ *Dispute opened.*\nReference: ${ref}\n\nOur team will review this trade. Keep your payment proof ready.\n\n` +
                MAIN_MENU,
            );
            session.state = "MENU";
            session.p2p = undefined;
            saveSession(phone, session);
          } catch (err) {
            await sendText(phone, `❌ ${api.safeApiError(err)}`);
            await sendText(phone, _p2pTradeMenu(tradeType));
          }
          return;
        }

        // Default — show trade menu with exit hint
        await sendText(
          phone,
          _p2pTradeMenu(tradeType) +
            "\n\n_(Type *0* or *menu* to return to the main menu)_",
        );
        return;
      }

      // ─── ORDER PAGINATION ──────────────────────────────────────────────────
      case "ORDER_PAGINATION": {
        if (input.trim().toLowerCase() === "next") {
          session.orderPage = (session.orderPage || 1) + 1;
          saveSession(phone, session);
          await sendText(phone, "⏳ Fetching more orders...");
          try {
            const data = await api.getMyOrders(
              session.token,
              session.orderPage,
              5,
            );
            const trades = data.trades || [];
            const total = data.total || 0;
            const pageSize = data.pageSize || 5;
            const totalPages = Math.ceil(total / pageSize) || 1;
            if (!trades || trades.length === 0) {
              await sendText(phone, "No more orders.\n\n" + MAIN_MENU);
              session.state = "MENU";
              saveSession(phone, session);
              return;
            }
            const lines = trades.map((o, i) => {
              const s =
                o.status === "COMPLETED"
                  ? "Completed"
                  : o.status === "PENDING"
                    ? "Pending"
                    : o.status === "DISPUTED" || o.status === "DISPUTE_PENDING"
                      ? "Dispute"
                      : o.status === "CANCELLED_REVERSED"
                        ? "Cancelled"
                        : o.status || "Unknown";
              return `${i + 1}. [${s}] ${o.side} ${o.currencySource} → ${o.currencyTarget}\n   Amount: ${formatAmount(o.amountFiat)} ${o.currencySource} / ${formatAmount(o.amountCrypto)} ${o.currencyTarget}\n   Ref: ${o.reference}\n   Date: ${formatDate(o.createdAt)}`;
            });
            let message = `🔄 *My Recent Orders (Page ${session.orderPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
            if (session.orderPage < totalPages)
              message += "Reply *next* to see more.\n\n";
            message += MAIN_MENU;
            await sendText(phone, message);
            session.state =
              session.orderPage < totalPages ? "ORDER_PAGINATION" : "MENU";
            saveSession(phone, session);
          } catch (err) {
            await sendText(
              phone,
              `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
            );
            session.state = "MENU";
            saveSession(phone, session);
          }
        } else {
          session.state = "MENU";
          saveSession(phone, session);
          await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
        }
        break;
      }

      // ─── TRANSACTION PAGINATION ────────────────────────────────────────────
      case "TXN_PAGINATION": {
        if (input.trim().toLowerCase() === "next") {
          session.txnPage = (session.txnPage || 1) + 1;
          saveSession(phone, session);
          await sendText(phone, "⏳ Fetching more transactions...");
          try {
            const data = await api.getMyTransactions(session.token, {
              page: session.txnPage,
              limit: 5,
            });
            const txns =
              data.transactions || (data.data && data.data.transactions);
            const totalPages = data.totalPages || 1;
            if (!txns || txns.length === 0) {
              await sendText(phone, "No more transactions.\n\n" + MAIN_MENU);
              session.state = "MENU";
              saveSession(phone, session);
              return;
            }
            const lines = txns.map((t, i) => {
              const s =
                t.status === "COMPLETED"
                  ? "Completed"
                  : t.status === "PENDING"
                    ? "Pending"
                    : "Failed";
              return `${i + 1}. [${s}] ${t.type}\n   Amount: ${formatAmount(t.amount, t.currency || "")}\n   Date: ${formatDate(t.createdAt)}`;
            });
            let message = `📄 *Recent Transactions (Page ${session.txnPage}/${totalPages})*\n\n${lines.join("\n\n")}\n\n`;
            if (session.txnPage < totalPages)
              message += "Reply *next* to see more.\n\n";
            message += MAIN_MENU;
            await sendText(phone, message);
            session.state =
              session.txnPage < totalPages ? "TXN_PAGINATION" : "MENU";
            saveSession(phone, session);
          } catch (err) {
            await sendText(
              phone,
              `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
            );
            session.state = "MENU";
            saveSession(phone, session);
          }
        } else {
          session.state = "MENU";
          saveSession(phone, session);
          await sendText(phone, `Returning to menu.\n\n${MAIN_MENU}`);
        }
        break;
      }

      // ─── DEPOSIT FLOW ──────────────────────────────────────────────────────
      //
      // State machine:
      //   DEPOSIT_SELECT_METHOD
      //     ├─ 1 (NGN) → getWallet → filter NGN wallet → display → MENU
      //     └─ 2 (Crypto) → DEPOSIT_SELECT_CRYPTO_ASSET
      //                       → getWallet → filter USDC/CNGN → display → MENU
      //
      // Both paths use GET /getWallet (api.getDashboardBalances is NOT used here;
      // we call the dedicated wallet-list endpoint via api.getDepositAddress with
      // a special "wallet-list" flag — actually we call getWallet directly).
      // The API returns { success, wallets: [{currency, accountName,
      // accountNumber, bankName, walletAddress}] }. We filter by currency.

      case "DEPOSIT_SELECT_METHOD": {
        if (input === "0") {
          session.state = "MENU";
          saveSession(phone, session);
          await sendText(phone, MAIN_MENU);
          return;
        }

        if (input === "1") {
          // ── NGN path: show permanent Blockradar virtual account ────────────
          await sendText(phone, "⏳ Loading your NGN deposit account...");
          try {
            // getWallet returns { success, wallets: [...] }
            const res = await api.getWallet(session.token);
            const wallets = res.wallets || [];
            const ngn = wallets.find(
              (w) => (w.currency || "").toUpperCase() === "NGN",
            );
            if (ngn && ngn.accountNumber) {
              await sendText(
                phone,
                `🏦 *Your NGN Deposit Account*\n\n` +
                  `🏛️ Bank: *${ngn.bankName}*\n` +
                  `👤 Account Name: *${ngn.accountName}*\n` +
                  `🔢 Account Number: *${ngn.accountNumber}*\n\n` +
                  `✅ This account is *permanent* — use it for all your NGN deposits.\n` +
                  `💡 Transfer any amount via bank app, USSD, or internet banking.\n` +
                  `⏱ Processing usually completes within a few minutes.\n\n` +
                  `⚠️ *Important:*\n` +
                  `• Only send NGN — no foreign currencies\n` +
                  `• Only transfer from your own bank account\n\n` +
                  MAIN_MENU,
              );
            } else {
              await sendText(
                phone,
                `❌ No NGN deposit account found. Please complete KYC or contact support.\n\n${MAIN_MENU}`,
              );
            }
          } catch (err) {
            await sendText(
              phone,
              `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
            );
          }
          session.state = "MENU";
          saveSession(phone, session);
          return;
        }

        if (input === "2") {
          // ── Crypto path: choose asset ──────────────────────────────────────
          session.state = "DEPOSIT_SELECT_CRYPTO_ASSET";
          saveSession(phone, session);
          await sendText(
            phone,
            `₿ *Deposit Crypto*\n\nWhich asset do you want to deposit?\n\n` +
              `1️⃣  USDC — USD Coin on Base\n` +
              `2️⃣  CNGN — Crypto Naira on Base\n\n` +
              `Reply *1* or *2*, or *0* to go back.`,
          );
          return;
        }

        await sendText(
          phone,
          "⚠️ Please reply *1* for Naira, *2* for Crypto, or *0* to go back.",
        );
        break;
      }

      case "DEPOSIT_SELECT_CRYPTO_ASSET": {
        if (input === "0") {
          session.state = "DEPOSIT_SELECT_METHOD";
          saveSession(phone, session);
          await sendText(
            phone,
            `💵 *Deposit Funds*\n\nHow would you like to deposit?\n\n` +
              `1️⃣  Deposit with Naira — bank transfer to your dedicated NGN account\n` +
              `2️⃣  Deposit Crypto — send USDC or CNGN to your wallet address\n\n` +
              `Reply *1* or *2*, or *0* to go back.`,
          );
          return;
        }

        const assetMap = { 1: "USDC", 2: "CNGN" };
        const chosenAsset = assetMap[input];
        if (!chosenAsset) {
          await sendText(
            phone,
            "⚠️ Please reply *1* for USDC, *2* for CNGN, or *0* to go back.",
          );
          return;
        }

        await sendText(
          phone,
          `⏳ Fetching your ${chosenAsset} deposit address...`,
        );
        try {
          // Reuse getWallet and filter by currency
          const res = await api.getWallet(session.token);
          const wallets = res.wallets || [];
          const wallet = wallets.find(
            (w) => (w.currency || "").toUpperCase() === chosenAsset,
          );
          if (wallet && wallet.walletAddress) {
            await sendText(
              phone,
              `₿ *${chosenAsset} Deposit Address*\n\n` +
                `Network: *Base*\n` +
                `Address:\n${wallet.walletAddress}\n\n` +
                `⚠️ *Important:*\n` +
                `• Only send ${chosenAsset} on the *Base* network\n` +
                `• Sending other assets may result in permanent loss\n` +
                `• Minimum deposit: 10 ${chosenAsset}\n\n` +
                MAIN_MENU,
            );
          } else {
            await sendText(
              phone,
              `❌ No ${chosenAsset} wallet address found. Please contact support.\n\n${MAIN_MENU}`,
            );
          }
        } catch (err) {
          await sendText(phone, `❌ ${api.safeApiError(err)}\n\n${MAIN_MENU}`);
        }
        session.state = "MENU";
        saveSession(phone, session);
        break;
      }

      // ─── WITHDRAW FLOW ─────────────────────────────────────────────────────
      //
      // State machine:
      //   WITHDRAW_TYPE
      //     ├─ fiat   → WITHDRAW_FIAT_AMOUNT → WITHDRAW_FIAT_ACCOUNT
      //     │            → WITHDRAW_FIAT_BANK → WITHDRAW_FIAT_ACCOUNT_NAME
      //     │            → WITHDRAW_FIAT_CONFIRM → WITHDRAW_OTP
      //     └─ crypto → WITHDRAW_CRYPTO_AMOUNT → WITHDRAW_CRYPTO_ADDRESS
      //                 → WITHDRAW_CRYPTO_CONFIRM → WITHDRAW_OTP
      //
      //   walletCurrency: fiat = "CNGN", crypto = "USDC"
      //   Network is always Base for crypto — not collected from user.

      case "WITHDRAW_TYPE": {
        const type = input.toLowerCase();
        if (type === "fiat") {
          session.state = "WITHDRAW_FIAT_AMOUNT";
          session.withdraw = {
            type: "fiat",
            walletCurrency: "CNGN",
            fiatCurrency: "NGN",
          };
          saveSession(phone, session);
          await sendText(
            phone,
            "Enter the *amount* to withdraw in NGN (numbers only, e.g. *5000*):",
          );
        } else if (type === "crypto") {
          session.state = "WITHDRAW_CRYPTO_AMOUNT";
          session.withdraw = { type: "crypto", walletCurrency: "USDC" };
          saveSession(phone, session);
          await sendText(
            phone,
            "Enter the *amount* to withdraw in USDC (numbers only, e.g. *10*):",
          );
        } else {
          await sendText(phone, "Please reply with *fiat* or *crypto*:");
        }
        break;
      }

      // ── FIAT path ────────────────────────────────────────────────────────────

      case "WITHDRAW_FIAT_AMOUNT": {
        const amt = parseFloat(input.trim());
        if (isNaN(amt) || amt <= 0) {
          await sendText(phone, "Please enter a valid amount, e.g. *5000*:");
          return;
        }
        session.withdraw.amount = amt;
        session.state = "WITHDRAW_FIAT_ACCOUNT";
        saveSession(phone, session);
        await sendText(phone, "Enter your *bank account number* (10 digits):");
        break;
      }

      case "WITHDRAW_FIAT_ACCOUNT": {
        const acct = input.trim();
        if (!/^\d{10}$/.test(acct)) {
          await sendText(
            phone,
            "Account number must be exactly 10 digits. Please try again:",
          );
          return;
        }
        session.withdraw.destinationAccountNumber = acct;
        session.state = "WITHDRAW_FIAT_BANK";
        saveSession(phone, session);

        // Full bank list — synced with frontend withdraw page
        const SUPPORTED_BANKS = [
          { name: "Access Bank", code: "ABNGNGLA" },
          { name: "Diamond Bank", code: "DBLNNGLA" },
          { name: "Fidelity Bank", code: "FIDTNGLA" },
          { name: "FCMB", code: "FCMBNGLA" },
          { name: "First Bank Of Nigeria", code: "FBNINGLA" },
          { name: "Guaranty Trust Bank", code: "GTBINGLA" },
          { name: "Polaris Bank", code: "PRDTNGLA" },
          { name: "Union Bank", code: "UBNINGLA" },
          { name: "United Bank for Africa", code: "UNAFNGLA" },
          { name: "Citibank", code: "CITINGLA" },
          { name: "Ecobank Bank", code: "ECOCNGLA" },
          { name: "Heritage Bank", code: "HBCLNGLA" },
          { name: "Keystone Bank", code: "PLNINGLA" },
          { name: "Stanbic IBTC Bank", code: "SBICNGLA" },
          { name: "Standard Chartered Bank", code: "SCBLNGLA" },
          { name: "Sterling Bank", code: "NAMENGLA" },
          { name: "Unity Bank", code: "ICITNGLA" },
          { name: "Suntrust Bank", code: "SUTGNGLA" },
          { name: "Providus Bank", code: "PROVNGLA" },
          { name: "FBNQuest Merchant Bank", code: "KDHLNGLA" },
          { name: "Greenwich Merchant Bank", code: "GMBLNGLA" },
          { name: "FSDH Merchant Bank", code: "FSDHNGLA" },
          { name: "Rand Merchant Bank", code: "FIRNNGLA" },
          { name: "Jaiz Bank", code: "JAIZNGLA" },
          { name: "Zenith Bank", code: "ZEIBNGLA" },
          { name: "Wema Bank", code: "WEMANGLA" },
          { name: "Kuda Microfinance Bank", code: "KUDANGPC" },
          { name: "OPay", code: "OPAYNGPC" },
          { name: "PalmPay", code: "PALMNGPC" },
          { name: "Paystack-Titan MFB", code: "PAYTNGPC" },
          { name: "Moniepoint MFB", code: "MONINGPC" },
          { name: "Safe Haven MFB", code: "SAHVNGPC" },
          { name: "BellBank MFB", code: "BELLNGPC" },
        ];
        session.withdraw._bankList = SUPPORTED_BANKS;
        saveSession(phone, session);

        const bankMenu = SUPPORTED_BANKS.map(
          (b, i) => `${i + 1}. ${b.name}`,
        ).join("\n");
        await sendText(phone, `Select your *bank* by number:\n\n${bankMenu}`);
        break;
      }

      case "WITHDRAW_FIAT_BANK": {
        const bankList = session.withdraw._bankList || [];
        const raw = input.trim();
        let matched = null;

        const idx = parseInt(raw, 10);
        if (!isNaN(idx) && idx >= 1 && idx <= bankList.length) {
          matched = bankList[idx - 1];
        } else {
          const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
          matched = bankList.find(
            (b) =>
              norm(b.name).includes(norm(raw)) ||
              norm(raw).includes(norm(b.name)),
          );
        }

        if (!matched) {
          await sendText(
            phone,
            "Bank not recognised. Please enter the number from the list:",
          );
          return;
        }

        session.withdraw.bankName = matched.name;
        session.withdraw.institutionCode = matched.code;
        delete session.withdraw._bankList;
        session.state = "WITHDRAW_FIAT_ACCOUNT_NAME";
        saveSession(phone, session);
        await sendText(
          phone,
          "Enter the *account holder name* exactly as it appears on the account:",
        );
        break;
      }

      case "WITHDRAW_FIAT_ACCOUNT_NAME": {
        session.withdraw.accountName = input.trim();
        saveSession(phone, session);

        // Show summary and ask for confirmation before triggering OTP
        const w = session.withdraw;
        await sendText(
          phone,
          `📋 *Withdrawal Summary*\n\n` +
            `Amount: *₦${Number(w.amount).toLocaleString()}*\n` +
            `Bank: *${w.bankName}*\n` +
            `Account Number: *${w.destinationAccountNumber}*\n` +
            `Account Name: *${w.accountName}*\n\n` +
            `Reply *confirm* to proceed or *cancel* to abort.`,
        );
        session.state = "WITHDRAW_FIAT_CONFIRM";
        saveSession(phone, session);
        break;
      }

      case "WITHDRAW_FIAT_CONFIRM": {
        const reply = input.trim().toLowerCase();
        if (reply === "cancel") {
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          await sendText(phone, `Withdrawal cancelled.\n\n${MAIN_MENU}`);
          return;
        }
        if (reply !== "confirm") {
          await sendText(
            phone,
            "Please reply *confirm* to proceed or *cancel* to abort:",
          );
          return;
        }

        // Don't send OTP yet — tell user to open their email first so they
        // are ready to enter the code the moment it arrives. This keeps the
        // gap between OTP send and OTP entry under 30 seconds, well within
        // the 5-minute expiry window.
        session.state = "WITHDRAW_FIAT_READY";
        saveSession(phone, session);
        await sendText(
          phone,
          `✅ *Confirmed!*\n\n` +
            `⚠️ *Before we send the OTP:*\n` +
            `Open your email app *right now* and get ready to receive a 6-digit code.\n\n` +
            `When you are looking at your inbox and ready, reply *ready* and we will send the code immediately.\n\n` +
            `_(Reply *cancel* to abort)_`,
        );
        break;
      }

      // ── User is on their email app and ready — NOW send the OTP ─────────────
      case "WITHDRAW_FIAT_READY": {
        const reply = input.trim().toLowerCase();
        if (reply === "cancel") {
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          await sendText(phone, `Withdrawal cancelled.\n\n${MAIN_MENU}`);
          return;
        }
        if (reply !== "ready") {
          await sendText(
            phone,
            `Open your email app first, then reply *ready* to receive your OTP.\nOr reply *cancel* to abort.`,
          );
          return;
        }

        await sendText(phone, "⏳ Sending OTP to your email now...");
        try {
          await api.initiateWithdrawal(session.token, {
            walletCurrency: session.withdraw.walletCurrency,
            amount: Number(session.withdraw.amount),
          });
        } catch (err) {
          await sendText(
            phone,
            `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
          );
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          return;
        }

        session.state = "WITHDRAW_OTP";
        saveSession(phone, session);
        await sendText(
          phone,
          `✅ Code sent! Enter the *6-digit code* from your email *immediately*.\n\n_(Check spam if not received. Type *resend* for a new code.)_`,
        );
        break;
      }

      // ── CRYPTO path ─────────────────────────────────────────────────────────
      // Network is always Base — no need to ask the user.

      case "WITHDRAW_CRYPTO_AMOUNT": {
        const amt = parseFloat(input.trim());
        if (isNaN(amt) || amt <= 0) {
          await sendText(phone, "Please enter a valid amount, e.g. *10*:");
          return;
        }
        session.withdraw.amount = amt;
        session.state = "WITHDRAW_CRYPTO_ADDRESS";
        saveSession(phone, session);
        await sendText(
          phone,
          "Enter the *recipient wallet address* (Base network only):",
        );
        break;
      }

      case "WITHDRAW_CRYPTO_ADDRESS": {
        const addr = input.trim();
        if (!addr || addr.length < 10) {
          await sendText(phone, "Please enter a valid wallet address:");
          return;
        }
        session.withdraw.externalCryptoAddress = addr;
        saveSession(phone, session);

        // Show summary and ask for confirmation before triggering OTP
        const cw = session.withdraw;
        await sendText(
          phone,
          `📋 *Withdrawal Summary*\n\n` +
            `Amount: *${cw.amount} USDC*\n` +
            `Network: *Base*\n` +
            `To Address: *${cw.externalCryptoAddress}*\n\n` +
            `Reply *confirm* to proceed or *cancel* to abort.`,
        );
        session.state = "WITHDRAW_CRYPTO_CONFIRM";
        saveSession(phone, session);
        break;
      }

      case "WITHDRAW_CRYPTO_CONFIRM": {
        const reply = input.trim().toLowerCase();
        if (reply === "cancel") {
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          await sendText(phone, `Withdrawal cancelled.\n\n${MAIN_MENU}`);
          return;
        }
        if (reply !== "confirm") {
          await sendText(
            phone,
            "Please reply *confirm* to proceed or *cancel* to abort:",
          );
          return;
        }

        // Same ready-gate as fiat — user opens email first, THEN we send OTP
        session.state = "WITHDRAW_CRYPTO_READY";
        saveSession(phone, session);
        await sendText(
          phone,
          `✅ *Confirmed!*\n\n` +
            `⚠️ *Before we send the OTP:*\n` +
            `Open your email app *right now* and get ready to receive a 6-digit code.\n\n` +
            `When you are looking at your inbox and ready, reply *ready* and we will send the code immediately.\n\n` +
            `_(Reply *cancel* to abort)_`,
        );
        break;
      }

      // ── Crypto: user is ready — NOW send OTP ─────────────────────────────────
      case "WITHDRAW_CRYPTO_READY": {
        const reply = input.trim().toLowerCase();
        if (reply === "cancel") {
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          await sendText(phone, `Withdrawal cancelled.\n\n${MAIN_MENU}`);
          return;
        }
        if (reply !== "ready") {
          await sendText(
            phone,
            `Open your email app first, then reply *ready* to receive your OTP.\nOr reply *cancel* to abort.`,
          );
          return;
        }

        await sendText(phone, "⏳ Sending OTP to your email now...");
        try {
          await api.initiateWithdrawal(session.token, {
            walletCurrency: session.withdraw.walletCurrency,
            amount: Number(session.withdraw.amount),
          });
        } catch (err) {
          await sendText(
            phone,
            `❌ Could not send OTP: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
          );
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          return;
        }

        session.state = "WITHDRAW_OTP";
        saveSession(phone, session);
        await sendText(
          phone,
          `✅ Code sent! Enter the *6-digit code* from your email *immediately*.\n\n_(Check spam if not received. Type *resend* for a new code.)_`,
        );
        break;
      }

      // ── OTP verification (shared by fiat & crypto) ───────────────────────────

      case "WITHDRAW_OTP": {
        const otpCode = input.trim();

        // Allow user to request a fresh OTP without restarting the whole flow
        if (otpCode.toLowerCase() === "resend") {
          await sendText(phone, "\u23f3 Sending a fresh OTP to your email...");
          try {
            await api.initiateWithdrawal(session.token, {
              walletCurrency: session.withdraw.walletCurrency,
              amount: Number(session.withdraw.amount),
            });
            await sendText(
              phone,
              `\u2705 Fresh OTP sent. Enter the *6-digit code* from your email now:`,
            );
          } catch (resendErr) {
            await sendText(
              phone,
              `\u274c Could not resend OTP: ${api.safeApiError(resendErr)}\n\nType *resend* to try again or *0* for main menu.`,
            );
          }
          return;
        }

        if (!/^\d{6}$/.test(otpCode)) {
          await sendText(
            phone,
            "Please enter the 6-digit OTP from your email (or type *resend* to get a new code):",
          );
          return;
        }

        await sendText(
          phone,
          "\u23f3 Verifying OTP and processing withdrawal...",
        );

        try {
          const w = session.withdraw;
          let res;

          if (w.type === "fiat") {
            res = await api.completeFiatWithdrawal(session.token, {
              walletCurrency: w.walletCurrency, // "CNGN"
              fiatCurrency: w.fiatCurrency, // "NGN"
              amount: Number(w.amount), // always Number
              otpCode,
              destinationAccountNumber: w.destinationAccountNumber,
              institutionCode: w.institutionCode,
              accountName: w.accountName,
            });
          } else {
            res = await api.completeCryptoWithdrawal(session.token, {
              walletCurrency: w.walletCurrency, // "USDC"
              amount: Number(w.amount), // always Number
              otpCode,
              externalCryptoAddress: w.externalCryptoAddress,
            });
          }

          const ref =
            res.reference ||
            res.data?.reference ||
            res.data?.transaction?.reference ||
            "-";
          const symbol = w.type === "fiat" ? "\u20a6" : "";
          const unit = w.type === "fiat" ? " NGN" : " USDC";
          const dest =
            w.type === "fiat"
              ? `${w.destinationAccountNumber} (${w.bankName})`
              : w.externalCryptoAddress;
          await sendText(
            phone,
            `\u2705 *Withdrawal Successful!*\n\n` +
              `Amount: *${symbol}${Number(w.amount).toLocaleString()}${unit}*\n` +
              `To: ${dest}\n` +
              `Ref: ${ref}\n\n` +
              `Your funds are on their way. \u2728\n\n${MAIN_MENU}`,
          );
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
        } catch (err) {
          // Log the raw error so you can see the real message in your server logs
          console.error(
            "[BOT] WITHDRAW_OTP error raw:",
            err?.response?.data || err?.message || err,
          );

          const errMsg = api.safeApiError(err);
          const errLower = errMsg.toLowerCase();

          // Detect OTP-specific errors — wrong or already-used code
          const isWrongOtp =
            errLower.includes("invalid otp") ||
            errLower.includes("incorrect otp") ||
            (errLower.includes("otp") && errLower.includes("invalid")) ||
            errLower.includes("wrong otp");

          // Detect order expiry — Paycrest order TTL exceeded
          const isExpiry =
            errLower.includes("expired") ||
            errLower.includes("paycrest") ||
            errLower.includes("order not found") ||
            errLower.includes("order has expired");

          if (isWrongOtp) {
            // Let user retry the OTP without re-initiating
            await sendText(
              phone,
              `\u274c *Incorrect OTP.* Please check your email and try again, or reply *resend* to get a new code:`,
            );
            // Stay in WITHDRAW_OTP state
          } else if (isExpiry) {
            await sendText(
              phone,
              `\u26a0\ufe0f *The withdrawal order expired* before it could be processed.\n\n` +
                `This usually happens when too much time passed between initiating and entering the OTP.\n\n` +
                `Reply *retry* to send a fresh OTP and try again, or *0* to return to the main menu.`,
            );
            session.state = "WITHDRAW_RETRY";
            saveSession(phone, session);
          } else {
            await sendText(
              phone,
              `\u274c *Withdrawal failed:* ${errMsg}\n\nPlease try again.\n\n${MAIN_MENU}`,
            );
            session.state = "MENU";
            session.withdraw = undefined;
            saveSession(phone, session);
          }
        }
        break;
      }

      // ── Retry after expiry ──────────────────────────────────────────────────
      // Re-initiates using the same details but gates on "ready" first so the
      // user is already on their email before the new OTP is sent.

      case "WITHDRAW_RETRY": {
        const reply = input.trim().toLowerCase();
        if (reply === "0") {
          session.state = "MENU";
          session.withdraw = undefined;
          saveSession(phone, session);
          await sendText(phone, MAIN_MENU);
          return;
        }
        if (reply !== "retry") {
          await sendText(
            phone,
            "Reply *retry* to try again or *0* to return to the main menu:",
          );
          return;
        }

        // Send user to the ready-gate before firing a new OTP
        const readyState =
          session.withdraw?.type === "crypto"
            ? "WITHDRAW_CRYPTO_READY"
            : "WITHDRAW_FIAT_READY";
        session.state = readyState;
        saveSession(phone, session);
        await sendText(
          phone,
          `🔄 *Let's try again.*\n\n` +
            `Open your email app *right now* and get ready to receive a fresh 6-digit code.\n\n` +
            `When you are looking at your inbox and ready, reply *ready* and we will send a new code immediately.\n\n` +
            `_(Reply *0* to return to the main menu)_`,
        );
        break;
      }

      // ─── KYC FLOW ──────────────────────────────────────────────────────────
      case "KYC_FIRSTNAME": {
        session.kyc = session.kyc || {};
        session.kyc.firstname = input;
        session.state = "KYC_LASTNAME";
        saveSession(phone, session);
        await sendText(phone, "What is your *last name*?");
        break;
      }

      case "KYC_LASTNAME": {
        session.kyc.lastname = input;
        session.state = "KYC_GENDER";
        saveSession(phone, session);
        await sendText(phone, "What is your *gender*? (MALE/FEMALE)");
        break;
      }

      case "KYC_GENDER": {
        const gender = input.trim().toUpperCase();
        if (gender !== "MALE" && gender !== "FEMALE") {
          await sendText(phone, "Please reply MALE or FEMALE.");
          return;
        }
        session.kyc.gender = gender;
        session.state = "KYC_DOB";
        saveSession(phone, session);
        await sendText(phone, "What is your *date of birth*? (YYYY-MM-DD)");
        break;
      }

      case "KYC_DOB": {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
          await sendText(phone, "Enter date in YYYY-MM-DD format:");
          return;
        }
        session.kyc.dob = input.trim();
        session.state = "KYC_PHONE";
        saveSession(phone, session);
        await sendText(phone, "What is your *phone number*?");
        break;
      }

      case "KYC_PHONE": {
        session.kyc.phone_number = input;
        session.state = "KYC_ADDRESS";
        saveSession(phone, session);
        await sendText(phone, "What is your *residential address*?");
        break;
      }

      case "KYC_ADDRESS": {
        session.kyc.address = input;
        session.state = "KYC_STATE";
        saveSession(phone, session);
        await sendText(phone, "What is your *state*?");
        break;
      }

      case "KYC_STATE": {
        session.kyc.state = input;
        session.state = "KYC_CITY";
        saveSession(phone, session);
        await sendText(phone, "What is your *city*?");
        break;
      }

      case "KYC_CITY": {
        session.kyc.city = input;
        session.state = "KYC_COUNTRY";
        saveSession(phone, session);
        await sendText(phone, "What is your *country* of residence?");
        break;
      }

      case "KYC_COUNTRY": {
        session.kyc.country = input;
        if (input.trim().toLowerCase() === "nigeria") {
          session.state = "KYC_BVN";
          saveSession(phone, session);
          await sendText(phone, "Enter your *BVN*:");
        } else {
          session.state = "KYC_ID_TYPE";
          saveSession(phone, session);
          await sendText(
            phone,
            "What is your *ID type*? (e.g., National ID, Passport)",
          );
        }
        break;
      }

      case "KYC_BVN": {
        session.kyc.bvn = input;
        session.state = "KYC_NIN";
        saveSession(phone, session);
        await sendText(phone, "Enter your *NIN*:");
        break;
      }

      case "KYC_NIN": {
        session.kyc.nin_number = input;
        session.state = "KYC_ID_TYPE";
        saveSession(phone, session);
        await sendText(
          phone,
          "What is your *ID type*? (e.g., National ID, Passport)",
        );
        break;
      }

      case "KYC_ID_TYPE": {
        session.kyc.id_type = input;
        session.state = "KYC_ID_NUMBER";
        saveSession(phone, session);
        await sendText(phone, "What is your *ID number*?");
        break;
      }

      case "KYC_ID_NUMBER": {
        session.kyc.id_number = input;
        session.state = "KYC_ID_EXPIRY";
        saveSession(phone, session);
        await sendText(
          phone,
          "What is your *ID expiry date*? (YYYY-MM-DD or type *none*)",
        );
        break;
      }

      case "KYC_ID_EXPIRY": {
        session.kyc.id_expiry =
          input.trim().toLowerCase() === "none" ? "" : input.trim();
        await sendText(phone, "⏳ Submitting KYC...");
        try {
          await api.submitKyc(session.token, session.kyc);
          session.state = "MENU";
          session.kyc = undefined;
          saveSession(phone, session);
          await sendText(
            phone,
            `✅ KYC submitted and under review.\n\n${MAIN_MENU}`,
          );
        } catch (err) {
          session.state = "MENU";
          session.kyc = undefined;
          saveSession(phone, session);
          await sendText(
            phone,
            `❌ KYC failed: ${api.safeApiError(err)}\n\n${MAIN_MENU}`,
          );
        }
        break;
      }

      // ─── DEFAULT ───────────────────────────────────────────────────────────
      default: {
        clearSession(phone);
        await sendText(phone, WELCOME_SCREEN);
      }
    }
  } catch (err) {
    console.error("[BOT] Unhandled error in state:", session.state);
    console.error(
      "[BOT] Error details:",
      err?.response?.data || err?.message || err,
    );
    console.error("[BOT] Stack:", err?.stack);
    await sendText(
      phone,
      `❌ Something went wrong (state: ${session.state}). Please try again.\n\n${MAIN_MENU}`,
    );
    session.state = "MENU";
    saveSession(phone, session);
  }
}

module.exports = { handleIncoming };
