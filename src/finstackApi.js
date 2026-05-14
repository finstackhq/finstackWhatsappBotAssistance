// // // Initiate a P2P trade
// // async function initiateTrade(token, adId, amount, extra = {}) {
// //   const client = createClient(token);
// //   const res = await client.post(`/trade/initiate/${adId}`, { amount });
// //   return res.data;
// // }
// // // // Withdraw fiat

// // // async function withdrawFiat(
// // //   token,
// // //   { amount, currency, accountNumber, bankName },
// // // ) {
// // //   const client = createClient(token);
// // //   const res = await client.post("/wallet/withdraw/initiate", {
// // //     amount,
// // //     currency,
// // //     accountNumber,
// // //     bankName,
// // //   });
// // //   return res.data;
// // // }

// // // // Withdraw crypto
// // // async function withdrawCrypto(token, { amount, asset, address, network }) {
// // //   const client = createClient(token);
// // //   const res = await client.post("/wallet/cryptoComplete", {
// // //     amount,
// // //     asset,
// // //     address,
// // //     network,
// // //   });
// // //   return res.data;
// // // }
// // // // Fetch deposit address/account for a currency
// // // async function getDepositAddress(token, currency) {
// // //   const client = createClient(token);
// // //   const res = await client.get(`/wallet/deposit?currency=${currency}`);
// // //   return res.data;
// // // }
// // // // --- KYC API integration ---
// // // async function createKycSession(token) {
// // //   const client = createClient(token);
// // //   const res = await client.post("/kyc/kycSession");
// // //   return res.data;
// // // }

// // // async function submitKyc(token, kycData, files) {
// // //   // WhatsApp bot: Only supports text fields for now, so files param is ignored unless media support is added
// // //   const client = createClient(token);
// // //   // If files are present, use multipart/form-data, else JSON
// // //   if (files && Object.keys(files).length > 0) {
// // //     // Not implemented: WhatsApp media upload integration
// // //     throw new Error("Media upload not implemented in WhatsApp bot");
// // //   } else {
// // //     const res = await client.post("/kyc/submitKyc", kycData);
// // //     return res.data;
// // //   }
// // // }
// // // const axios = require("axios");

// // // const BASE_URL =
// // //   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";

// // // function createClient(token) {
// // //   return axios.create({
// // //     baseURL: BASE_URL,
// // //     timeout: 20000,
// // //     headers: {
// // //       "Content-Type": "application/json",
// // //       ...(token ? { Authorization: `Bearer ${token}` } : {}),
// // //     },
// // //   });
// // //   // Fetch deposit address/account for a currency
// // //   async function getDepositAddress(token, currency) {
// // //     const client = createClient(token);
// // //     const res = await client.get(`/wallets/deposit?currency=${currency}`);
// // //     return res.data;
// // //   }
// // // }

// // // async function login(email, password) {
// // //   const client = createClient();
// // //   const res = await client.post("/login", { email, password });
// // //   const u = res.data.user;
// // //   return {
// // //     token: u.accessToken,
// // //     email: u.email,
// // //     firstName: u.firstName,
// // //     lastName: u.lastName,
// // //     role: u.role,
// // //   };
// // // }

// // // async function getDashboardBalances(token) {
// // //   const client = createClient(token);
// // //   console.log("[getDashboardBalances] Called with token:", token);
// // //   try {
// // //     const res = await client.get("/wallet/user-balances");
// // //     return res.data;
// // //   } catch (err) {
// // //     console.error("[getDashboardBalances] API error:", err?.response?.data || err.message || err);
// // //     throw err;
// // //   }
// // // }

// // // async function getMyTransactions(token, limit = 5) {
// // //   const client = createClient(token);
// // //   const res = await client.get(`/transactions/my-transactions?limit=${limit}`);
// // //   return res.data.transactions;
// // // }

// // // async function getMyOrders(token, limit = 5) {
// // //   const client = createClient(token);
// // //   const res = await client.get(`/users/my-orders?limit=${limit}`);
// // //   return res.data.data || res.data.trades || [];
// // // }

// // // async function getMarketplaceAds(limit = 5) {
// // //   const client = createClient();
// // //   const res = await client.get(`/merchant/ads?limit=${limit}`);
// // //   return res.data.data;
// // // }

// // // async function getProfile(token) {
// // //   const client = createClient(token);
// // //   const res = await client.get("/users/me");
// // //   return res.data.data;
// // // }

// // // function safeApiError(err) {
// // //   if (axios.isAxiosError(err) || (err.response && err.response.data)) {
// // //     const data = err.response && err.response.data;
// // //     return (data && (data.message || data.error)) || err.message;
// // //   }
// // //   return "An unexpected error occurred. Please try again.";
// // // }

// // // module.exports = {
// // //   login,
// // //   getDashboardBalances,
// // //   getMyTransactions,
// // //   getMyOrders,
// // //   getMarketplaceAds,
// // //   getProfile,
// // //   safeApiError,
// // //   createKycSession,
// // //   submitKyc,
// // //   getDepositAddress,
// // //   withdrawFiat,
// // //   withdrawCrypto,
// // // };
// // const axios = require("axios");

// // const BASE_URL =
// //   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";

// // console.log("✅ API BASE URL:", BASE_URL);

// // function createClient(token) {
// //   return axios.create({
// //     baseURL: BASE_URL,
// //     timeout: 20000,
// //     headers: {
// //       "Content-Type": "application/json",
// //       ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //     },
// //   });
// // }

// // async function register({ firstName, lastName, email, password }) {
// //   const client = createClient();
// //   // howYouHeardAboutUs is optional on backend but included for completeness
// //   const res = await client.post("/register", {
// //     firstName,
// //     lastName,
// //     email,
// //     password,
// //     howYouHeardAboutUs: "WhatsApp Bot",
// //   });
// //   return res.data;
// // }

// // async function resendVerification(email) {
// //   const client = createClient();
// //   const res = await client.post("/resend-verification", { email });
// //   return res.data;
// // }

// // async function login(email, password) {
// //   const client = createClient();
// //   const res = await client.post("/login", { email, password });
// //   const u = res.data.user;
// //   return {
// //     token: u.accessToken,
// //     email: u.email,
// //     firstName: u.firstName,
// //     lastName: u.lastName,
// //     role: u.role,
// //   };
// // }

// // async function getDashboardBalances(token) {
// //   const client = createClient(token);
// //   const res = await client.get("/wallet/user-balances");
// //   return res.data;
// // }

// // async function getMyTransactions(token, limit = 5) {
// //   // Accept page and limit for pagination
// //   let page = 1;
// //   if (typeof limit === 'object' && limit !== null) {
// //     page = limit.page || 1;
// //     limit = limit.limit || 5;
// //   }
// //   const client = createClient(token);
// //   const res = await client.get(`/my-transactions?page=${page}&limit=${limit}`);
// //   return res.data;
// // }

// // async function getMyOrders(token, page = 1, limit = 5) {
// //   const client = createClient(token);
// //   const res = await client.get(`/my-orders?page=${page}&limit=${limit}`);
// //   // Return the full response for pagination
// //   return res.data;
// // }

// // // Accepts asset, fiat, type, limit, and page for filtering and pagination
// // async function getMarketplaceAds({ asset, fiat, type, limit = 20, page = 1 }) {
// //   const client = createClient();
// //   const params = { asset, fiat, type, limit, page };
// //   const res = await client.get('/ads', { params });
// //   return res.data;
// // }

// // async function getProfile(token) {
// //   const client = createClient(token);
// //   const res = await client.get("/me");
// //   return res.data;
// // }

// // async function getDepositAddress(token, currency) {
// //   const client = createClient(token);
// //   const res = await client.get(`/wallet/deposit?currency=${currency}`);
// //   return res.data;
// // }

// // async function createKycSession(token) {
// //   const client = createClient(token);
// //   const res = await client.post("/kyc/kycSession");
// //   return res.data;
// // }

// // async function submitKyc(token, kycData) {
// //   const client = createClient(token);
// //   const res = await client.post("/kyc/submitKyc", kycData);
// //   return res.data;
// // }

// // async function withdrawFiat(
// //   token,
// //   { amount, currency, accountNumber, bankName },
// // ) {
// //   const client = createClient(token);
// //   const res = await client.post("/wallet/withdraw/initiate", {
// //     amount,
// //     currency,
// //     accountNumber,
// //     bankName,
// //   });
// //   return res.data;
// // }

// // async function withdrawCrypto(token, { amount, asset, address, network }) {
// //   const client = createClient(token);
// //   const res = await client.post("/wallet/cryptoComplete", {
// //     amount,
// //     asset,
// //     address,
// //     network,
// //   });
// //   return res.data;
// // }

// // function safeApiError(err) {
// //   if (axios.isAxiosError(err) && err.response && err.response.data) {
// //     const data = err.response.data;
// //     return data.message || data.error || err.message;
// //   }
// //   return err.message || "An unexpected error occurred. Please try again.";
// // }
// // // Initiate Paycrest Onramp (Fiat → Stablecoin)
// // async function initiateOnramp(token, { amount, fiatCurrency, stablecoin }) {
// //   const client = createClient(token);
// //   const res = await client.post("/onramp/initiate", {
// //     amount,
// //     fiatCurrency,
// //     stablecoin,
// //   });
// //   return res.data;
// // }

// // module.exports = {
// //   register,
// //   resendVerification,
// //   login,
// //   getDashboardBalances,
// //   getMyTransactions,
// //   getMyOrders,
// //   getMarketplaceAds,
// //   getProfile,
// //   safeApiError,
// //   createKycSession,
// //   submitKyc,
// //   getDepositAddress,
// //   withdrawFiat,
// //   withdrawCrypto,
// //   initiateOnramp,
// //   initiateTrade,
// // };
// const axios = require("axios");

// const BASE_URL =
//   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";
// console.log("✅ API BASE URL:", BASE_URL);

// function createClient(token) {
//   return axios.create({
//     baseURL: BASE_URL,
//     timeout: 20000,
//     headers: {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//   });
// }

// // ─── AUTH ──────────────────────────────────────────────────────────────────────
// async function register({ firstName, lastName, email, password }) {
//   const client = createClient();
//   const res = await client.post("/register", {
//     firstName,
//     lastName,
//     email,
//     password,
//     howYouHeardAboutUs: "WhatsApp Bot",
//   });
//   return res.data;
// }

// async function resendVerification(email) {
//   const client = createClient();
//   const res = await client.post("/resend-verification", { email });
//   return res.data;
// }

// async function login(email, password) {
//   const client = createClient();
//   const res = await client.post("/login", { email, password });
//   const u = res.data.user;
//   return {
//     token: u.accessToken,
//     email: u.email,
//     firstName: u.firstName,
//     lastName: u.lastName,
//     role: u.role,
//   };
// }

// // ─── PROFILE ───────────────────────────────────────────────────────────────────
// async function getProfile(token) {
//   const client = createClient(token);
//   const res = await client.get("/me");
//   return res.data;
// }

// // ─── WALLET ────────────────────────────────────────────────────────────────────
// async function getDashboardBalances(token) {
//   const client = createClient(token);
//   const res = await client.get("/wallet/user-balances");
//   return res.data;
// }

// async function getDepositAddress(token, currency) {
//   const client = createClient(token);
//   const res = await client.get(`/wallet/deposit?currency=${currency}`);
//   return res.data;
// }

// async function withdrawFiat(
//   token,
//   { amount, currency, accountNumber, bankName },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/wallet/withdraw/initiate", {
//     amount,
//     currency,
//     accountNumber,
//     bankName,
//   });
//   return res.data;
// }

// async function withdrawCrypto(token, { amount, asset, address, network }) {
//   const client = createClient(token);
//   const res = await client.post("/wallet/cryptoComplete", {
//     amount,
//     asset,
//     address,
//     network,
//   });
//   return res.data;
// }

// async function initiateOnramp(token, { amount, fiatCurrency, stablecoin }) {
//   const client = createClient(token);
//   const res = await client.post("/onramp/initiate", {
//     amount,
//     fiatCurrency,
//     stablecoin,
//   });
//   return res.data;
// }

// // ─── TRANSACTIONS & ORDERS ─────────────────────────────────────────────────────
// async function getMyTransactions(token, { page = 1, limit = 5 } = {}) {
//   const client = createClient(token);
//   const res = await client.get(`/my-transactions?page=${page}&limit=${limit}`);
//   return res.data;
// }

// async function getMyOrders(token, page = 1, limit = 5) {
//   const client = createClient(token);
//   const res = await client.get(`/my-orders?page=${page}&limit=${limit}`);
//   return res.data;
// }

// // ─── KYC ───────────────────────────────────────────────────────────────────────
// async function createKycSession(token) {
//   const client = createClient(token);
//   const res = await client.post("/kyc/kycSession");
//   return res.data;
// }

// async function submitKyc(token, kycData) {
//   const client = createClient(token);
//   const res = await client.post("/kyc/submitKyc", kycData);
//   return res.data;
// }

// // ─── P2P ADS ───────────────────────────────────────────────────────────────────
// async function getMarketplaceAds({
//   asset,
//   fiat,
//   type,
//   limit = 100,
//   page = 1,
// } = {}) {
//   const client = createClient();
//   const params = {};
//   if (asset) params.asset = asset;
//   if (fiat) params.fiat = fiat;
//   if (type) params.type = type;
//   params.limit = limit;
//   params.page = page;
//   const res = await client.get("/ads", { params });
//   return res.data;
// }

// // ─── P2P TRADE ─────────────────────────────────────────────────────────────────
// async function initiateTrade(token, adId, amountSource) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/initiate/${adId}`, { amountSource: amount, ...extra });
//   return res.data;
// }

// async function getTradeDetails(token, reference) {
//   const client = createClient(token);
//   const res = await client.get(`/trade/${reference}`);
//   return res.data;
// }

// async function confirmBuyerPayment(token, reference) {
//   const client = createClient(token);
//   const res = await client.post(
//     `/trade/${reference}/confirm-buyer-payment`,
//     {},
//   );
//   return res.data;
// }

// async function merchantMarkPaid(token, reference) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/${reference}/merchant-paid`, {});
//   return res.data;
// }

// async function initiateSettlementOTP(token, reference) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/${reference}/initiate-release`, {});
//   return res.data;
// }

// async function confirmAndReleaseCrypto(token, reference, otp) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/${reference}/confirm-release`, { otp });
//   return res.data;
// }

// async function cancelTrade(token, reference) {
//   const client = createClient(token);
//   const res = await client.delete(`/trade/${reference}/cancel`);
//   return res.data;
// }

// // ─── ERROR HELPER ──────────────────────────────────────────────────────────────
// function safeApiError(err) {
//   if (axios.isAxiosError(err) && err.response && err.response.data) {
//     const data = err.response.data;
//     return data.message || data.error || err.message;
//   }
//   return err.message || "An unexpected error occurred. Please try again.";
// }

// module.exports = {
//   register,
//   resendVerification,
//   login,
//   getProfile,
//   getDashboardBalances,
//   getDepositAddress,
//   withdrawFiat,
//   withdrawCrypto,
//   initiateOnramp,
//   getMyTransactions,
//   getMyOrders,
//   createKycSession,
//   submitKyc,
//   getMarketplaceAds,
//   initiateTrade,
//   getTradeDetails,
//   confirmBuyerPayment,
//   merchantMarkPaid,
//   initiateSettlementOTP,
//   confirmAndReleaseCrypto,
//   cancelTrade,
//   safeApiError,
// };
// // Initiate a P2P trade
// async function initiateTrade(token, adId, amount, extra = {}) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/initiate/${adId}`, { amount });
//   return res.data;
// }
// // // Withdraw fiat

// // async function withdrawFiat(
// //   token,
// //   { amount, currency, accountNumber, bankName },
// // ) {
// //   const client = createClient(token);
// //   const res = await client.post("/wallet/withdraw/initiate", {
// //     amount,
// //     currency,
// //     accountNumber,
// //     bankName,
// //   });
// //   return res.data;
// // }

// // // Withdraw crypto
// // async function withdrawCrypto(token, { amount, asset, address, network }) {
// //   const client = createClient(token);
// //   const res = await client.post("/wallet/cryptoComplete", {
// //     amount,
// //     asset,
// //     address,
// //     network,
// //   });
// //   return res.data;
// // }
// // // Fetch deposit address/account for a currency
// // async function getDepositAddress(token, currency) {
// //   const client = createClient(token);
// //   const res = await client.get(`/wallet/deposit?currency=${currency}`);
// //   return res.data;
// // }
// // // --- KYC API integration ---
// // async function createKycSession(token) {
// //   const client = createClient(token);
// //   const res = await client.post("/kyc/kycSession");
// //   return res.data;
// // }

// // async function submitKyc(token, kycData, files) {
// //   // WhatsApp bot: Only supports text fields for now, so files param is ignored unless media support is added
// //   const client = createClient(token);
// //   // If files are present, use multipart/form-data, else JSON
// //   if (files && Object.keys(files).length > 0) {
// //     // Not implemented: WhatsApp media upload integration
// //     throw new Error("Media upload not implemented in WhatsApp bot");
// //   } else {
// //     const res = await client.post("/kyc/submitKyc", kycData);
// //     return res.data;
// //   }
// // }
// // const axios = require("axios");

// // const BASE_URL =
// //   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";

// // function createClient(token) {
// //   return axios.create({
// //     baseURL: BASE_URL,
// //     timeout: 20000,
// //     headers: {
// //       "Content-Type": "application/json",
// //       ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //     },
// //   });
// //   // Fetch deposit address/account for a currency
// //   async function getDepositAddress(token, currency) {
// //     const client = createClient(token);
// //     const res = await client.get(`/wallets/deposit?currency=${currency}`);
// //     return res.data;
// //   }
// // }

// // async function login(email, password) {
// //   const client = createClient();
// //   const res = await client.post("/login", { email, password });
// //   const u = res.data.user;
// //   return {
// //     token: u.accessToken,
// //     email: u.email,
// //     firstName: u.firstName,
// //     lastName: u.lastName,
// //     role: u.role,
// //   };
// // }

// // async function getDashboardBalances(token) {
// //   const client = createClient(token);
// //   console.log("[getDashboardBalances] Called with token:", token);
// //   try {
// //     const res = await client.get("/wallet/user-balances");
// //     return res.data;
// //   } catch (err) {
// //     console.error("[getDashboardBalances] API error:", err?.response?.data || err.message || err);
// //     throw err;
// //   }
// // }

// // async function getMyTransactions(token, limit = 5) {
// //   const client = createClient(token);
// //   const res = await client.get(`/transactions/my-transactions?limit=${limit}`);
// //   return res.data.transactions;
// // }

// // async function getMyOrders(token, limit = 5) {
// //   const client = createClient(token);
// //   const res = await client.get(`/users/my-orders?limit=${limit}`);
// //   return res.data.data || res.data.trades || [];
// // }

// // async function getMarketplaceAds(limit = 5) {
// //   const client = createClient();
// //   const res = await client.get(`/merchant/ads?limit=${limit}`);
// //   return res.data.data;
// // }

// // async function getProfile(token) {
// //   const client = createClient(token);
// //   const res = await client.get("/users/me");
// //   return res.data.data;
// // }

// // function safeApiError(err) {
// //   if (axios.isAxiosError(err) || (err.response && err.response.data)) {
// //     const data = err.response && err.response.data;
// //     return (data && (data.message || data.error)) || err.message;
// //   }
// //   return "An unexpected error occurred. Please try again.";
// // }

// // module.exports = {
// //   login,
// //   getDashboardBalances,
// //   getMyTransactions,
// //   getMyOrders,
// //   getMarketplaceAds,
// //   getProfile,
// //   safeApiError,
// //   createKycSession,
// //   submitKyc,
// //   getDepositAddress,
// //   withdrawFiat,
// //   withdrawCrypto,
// // };
// const axios = require("axios");

// const BASE_URL =
//   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";

// console.log("✅ API BASE URL:", BASE_URL);

// function createClient(token) {
//   return axios.create({
//     baseURL: BASE_URL,
//     timeout: 20000,
//     headers: {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//   });
// }

// async function register({ firstName, lastName, email, password }) {
//   const client = createClient();
//   // howYouHeardAboutUs is optional on backend but included for completeness
//   const res = await client.post("/register", {
//     firstName,
//     lastName,
//     email,
//     password,
//     howYouHeardAboutUs: "WhatsApp Bot",
//   });
//   return res.data;
// }

// async function resendVerification(email) {
//   const client = createClient();
//   const res = await client.post("/resend-verification", { email });
//   return res.data;
// }

// async function login(email, password) {
//   const client = createClient();
//   const res = await client.post("/login", { email, password });
//   const u = res.data.user;
//   return {
//     token: u.accessToken,
//     email: u.email,
//     firstName: u.firstName,
//     lastName: u.lastName,
//     role: u.role,
//   };
// }

// async function getDashboardBalances(token) {
//   const client = createClient(token);
//   const res = await client.get("/wallet/user-balances");
//   return res.data;
// }

// async function getMyTransactions(token, limit = 5) {
//   // Accept page and limit for pagination
//   let page = 1;
//   if (typeof limit === 'object' && limit !== null) {
//     page = limit.page || 1;
//     limit = limit.limit || 5;
//   }
//   const client = createClient(token);
//   const res = await client.get(`/my-transactions?page=${page}&limit=${limit}`);
//   return res.data;
// }

// async function getMyOrders(token, page = 1, limit = 5) {
//   const client = createClient(token);
//   const res = await client.get(`/my-orders?page=${page}&limit=${limit}`);
//   // Return the full response for pagination
//   return res.data;
// }

// // Accepts asset, fiat, type, limit, and page for filtering and pagination
// async function getMarketplaceAds({ asset, fiat, type, limit = 20, page = 1 }) {
//   const client = createClient();
//   const params = { asset, fiat, type, limit, page };
//   const res = await client.get('/ads', { params });
//   return res.data;
// }

// async function getProfile(token) {
//   const client = createClient(token);
//   const res = await client.get("/me");
//   return res.data;
// }

// async function getDepositAddress(token, currency) {
//   const client = createClient(token);
//   const res = await client.get(`/wallet/deposit?currency=${currency}`);
//   return res.data;
// }

// async function createKycSession(token) {
//   const client = createClient(token);
//   const res = await client.post("/kyc/kycSession");
//   return res.data;
// }

// async function submitKyc(token, kycData) {
//   const client = createClient(token);
//   const res = await client.post("/kyc/submitKyc", kycData);
//   return res.data;
// }

// async function withdrawFiat(
//   token,
//   { amount, currency, accountNumber, bankName },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/wallet/withdraw/initiate", {
//     amount,
//     currency,
//     accountNumber,
//     bankName,
//   });
//   return res.data;
// }

// async function withdrawCrypto(token, { amount, asset, address, network }) {
//   const client = createClient(token);
//   const res = await client.post("/wallet/cryptoComplete", {
//     amount,
//     asset,
//     address,
//     network,
//   });
//   return res.data;
// }

// function safeApiError(err) {
//   if (axios.isAxiosError(err) && err.response && err.response.data) {
//     const data = err.response.data;
//     return data.message || data.error || err.message;
//   }
//   return err.message || "An unexpected error occurred. Please try again.";
// }
// // Initiate Paycrest Onramp (Fiat → Stablecoin)
// async function initiateOnramp(token, { amount, fiatCurrency, stablecoin }) {
//   const client = createClient(token);
//   const res = await client.post("/onramp/initiate", {
//     amount,
//     fiatCurrency,
//     stablecoin,
//   });
//   return res.data;
// }

// module.exports = {
//   register,
//   resendVerification,
//   login,
//   getDashboardBalances,
//   getMyTransactions,
//   getMyOrders,
//   getMarketplaceAds,
//   getProfile,
//   safeApiError,
//   createKycSession,
//   submitKyc,
//   getDepositAddress,
//   withdrawFiat,
//   withdrawCrypto,
//   initiateOnramp,
//   initiateTrade,
// };
const axios = require("axios");

const BASE_URL =
  process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";
console.log("✅ API BASE URL:", BASE_URL);

function createClient(token) {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 20000,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

// ─── AUTH ──────────────────────────────────────────────────────────────────────
async function register({ firstName, lastName, email, password }) {
  const client = createClient();
  const res = await client.post("/register", {
    firstName,
    lastName,
    email,
    password,
    howYouHeardAboutUs: "WhatsApp Bot",
  });
  return res.data;
}

async function resendVerification(email) {
  const client = createClient();
  const res = await client.post("/resend-verification", { email });
  return res.data;
}

async function login(email, password) {
  const client = createClient();
  const res = await client.post("/login", { email, password });
  const u = res.data.user;
  return {
    token: u.accessToken,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
  };
}

// ─── PROFILE ───────────────────────────────────────────────────────────────────
async function getProfile(token) {
  const client = createClient(token);
  const res = await client.get("/me");
  return res.data;
}

// ─── WALLET ────────────────────────────────────────────────────────────────────
async function getDashboardBalances(token) {
  const client = createClient(token);
  const res = await client.get("/wallet/user-balances");
  return res.data;
}

async function getDepositAddress(token, currency) {
  const client = createClient(token);
  const res = await client.get(`/wallet/deposit?currency=${currency}`);
  return res.data;
}

async function withdrawFiat(
  token,
  { amount, currency, accountNumber, bankName },
) {
  const client = createClient(token);
  const res = await client.post("/wallet/withdraw/initiate", {
    amount,
    currency,
    accountNumber,
    bankName,
  });
  return res.data;
}

async function withdrawCrypto(token, { amount, asset, address, network }) {
  const client = createClient(token);
  const res = await client.post("/wallet/cryptoComplete", {
    amount,
    asset,
    address,
    network,
  });
  return res.data;
}

async function initiateOnramp(token, { amount, fiatCurrency, stablecoin }) {
  const client = createClient(token);
  const res = await client.post("/onramp/initiate", {
    amount,
    fiatCurrency,
    stablecoin,
  });
  return res.data;
}

// ─── TRANSACTIONS & ORDERS ─────────────────────────────────────────────────────
async function getMyTransactions(token, { page = 1, limit = 5 } = {}) {
  const client = createClient(token);
  const res = await client.get(`/my-transactions?page=${page}&limit=${limit}`);
  return res.data;
}

async function getMyOrders(token, page = 1, limit = 5) {
  const client = createClient(token);
  const res = await client.get(`/my-orders?page=${page}&limit=${limit}`);
  return res.data;
}

// ─── KYC ───────────────────────────────────────────────────────────────────────
async function createKycSession(token) {
  const client = createClient(token);
  const res = await client.post("/kyc/kycSession");
  return res.data;
}

async function submitKyc(token, kycData) {
  const client = createClient(token);
  const res = await client.post("/kyc/submitKyc", kycData);
  return res.data;
}

// ─── P2P ADS ───────────────────────────────────────────────────────────────────
async function getMarketplaceAds({
  asset,
  fiat,
  type,
  limit = 100,
  page = 1,
} = {}) {
  const client = createClient();
  const params = {};
  if (asset) params.asset = asset;
  if (fiat) params.fiat = fiat;
  if (type) params.type = type;
  params.limit = limit;
  params.page = page;
  const res = await client.get("/ads", { params });
  return res.data;
}

// ─── P2P TRADE ─────────────────────────────────────────────────────────────────
async function initiateTrade(token, adId, amountSource, extra = {}) {
  const client = createClient(token);
  // extra may include { paymentDetails } for SELL trades
  const res = await client.post(`/trade/initiate/${adId}`, {
    amountSource,
    ...extra,
  });
  return res.data;
}

async function getTradeDetails(token, reference) {
  const client = createClient(token);
  const res = await client.get(`/trade/${reference}`);
  return res.data;
}

async function confirmBuyerPayment(token, reference) {
  const client = createClient(token);
  const res = await client.post(
    `/trade/${reference}/confirm-buyer-payment`,
    {},
  );
  return res.data;
}

async function merchantMarkPaid(token, reference) {
  const client = createClient(token);
  const res = await client.post(`/trade/${reference}/merchant-paid`, {});
  return res.data;
}

async function initiateSettlementOTP(token, reference) {
  const client = createClient(token);
  const res = await client.post(`/trade/${reference}/initiate-release`, {});
  return res.data;
}

async function confirmAndReleaseCrypto(token, reference, data) {
  const client = createClient(token);
  const res = await client.post(`/trade/${reference}/confirm-release`, data);
  return res.data;
}

async function cancelTrade(token, reference) {
  const client = createClient(token);
  const res = await client.delete(`/trade/${reference}/cancel`);
  return res.data;
}

// ─── ERROR HELPER ──────────────────────────────────────────────────────────────
function safeApiError(err) {
  if (axios.isAxiosError(err) && err.response && err.response.data) {
    const data = err.response.data;
    return data.message || data.error || err.message;
  }
  return err.message || "An unexpected error occurred. Please try again.";
}

module.exports = {
  register,
  resendVerification,
  login,
  getProfile,
  getDashboardBalances,
  getDepositAddress,
  withdrawFiat,
  withdrawCrypto,
  initiateOnramp,
  getMyTransactions,
  getMyOrders,
  createKycSession,
  submitKyc,
  getMarketplaceAds,
  initiateTrade,
  getTradeDetails,
  confirmBuyerPayment,
  merchantMarkPaid,
  initiateSettlementOTP,
  confirmAndReleaseCrypto,
  cancelTrade,
  safeApiError,
};
