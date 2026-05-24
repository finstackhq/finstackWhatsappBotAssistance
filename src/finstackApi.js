// const axios = require("axios");

// const BASE_URL =
//   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";
// console.log("API BASE URL:", BASE_URL);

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

// // Step 1: Initiate any withdrawal — triggers OTP email
// async function initiateWithdrawal(token, { walletCurrency, amount }) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/initiate", {
//     walletCurrency,
//     amount,
//   });
//   return res.data;
// }

// // Step 2a: Complete fiat (NGN) withdrawal with OTP
// async function completeFiatWithdrawal(
//   token,
//   {
//     walletCurrency,
//     fiatCurrency,
//     amount,
//     otpCode,
//     destinationAccountNumber,
//     institutionCode,
//     accountName,
//   },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/fiatComplete", {
//     walletCurrency,
//     fiatCurrency,
//     amount,
//     otpCode,
//     destinationAccountNumber,
//     institutionCode,
//     accountName,
//   });
//   return res.data;
// }

// // Step 2b: Complete crypto withdrawal with OTP
// async function completeCryptoWithdrawal(
//   token,
//   { walletCurrency, amount, otpCode, externalCryptoAddress },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/cryptoComplete", {
//     walletCurrency,
//     amount,
//     otpCode,
//     externalCryptoAddress,
//   });
//   return res.data;
// }

// // Legacy aliases kept for any other callers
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
// async function initiateTrade(token, adId, amountSource, extra = {}) {
//   const client = createClient(token);
//   // extra may include { paymentDetails } for SELL trades
//   const res = await client.post(`/trade/initiate/${adId}`, {
//     amountSource,
//     ...extra,
//   });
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

// async function confirmAndReleaseCrypto(token, reference, data) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/${reference}/confirm-release`, data);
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
//   initiateWithdrawal,
//   completeFiatWithdrawal,
//   completeCryptoWithdrawal,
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

// const axios = require("axios");

// const BASE_URL =
//   process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";
// console.log("API BASE URL:", BASE_URL);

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

// // Step 1: Initiate any withdrawal — triggers OTP email
// async function initiateWithdrawal(token, { walletCurrency, amount }) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/initiate", {
//     walletCurrency,
//     amount,
//   });
//   return res.data;
// }

// // Step 2a: Complete fiat (NGN) withdrawal with OTP
// async function completeFiatWithdrawal(
//   token,
//   {
//     walletCurrency,
//     fiatCurrency,
//     amount,
//     otpCode,
//     destinationAccountNumber,
//     institutionCode,
//     accountName,
//   },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/fiatComplete", {
//     walletCurrency,
//     fiatCurrency,
//     amount,
//     otpCode,
//     destinationAccountNumber,
//     institutionCode,
//     accountName,
//   });
//   return res.data;
// }

// // Step 2b: Complete crypto withdrawal with OTP
// async function completeCryptoWithdrawal(
//   token,
//   { walletCurrency, amount, otpCode, externalCryptoAddress },
// ) {
//   const client = createClient(token);
//   const res = await client.post("/withdraw/cryptoComplete", {
//     walletCurrency,
//     amount,
//     otpCode,
//     externalCryptoAddress,
//   });
//   return res.data;
// }

// // Legacy aliases kept for any other callers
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
// async function initiateTrade(token, adId, amountSource, extra = {}) {
//   const client = createClient(token);
//   // extra may include { paymentDetails } for SELL trades
//   const res = await client.post(`/trade/initiate/${adId}`, {
//     amountSource,
//     ...extra,
//   });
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

// async function confirmAndReleaseCrypto(token, reference, data) {
//   const client = createClient(token);
//   const res = await client.post(`/trade/${reference}/confirm-release`, data);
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
//   initiateWithdrawal,
//   completeFiatWithdrawal,
//   completeCryptoWithdrawal,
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
const axios = require("axios");

const BASE_URL =
  process.env.FINSTACK_API_URL || "https://api.usefinstack.co/api";
console.log("API BASE URL:", BASE_URL);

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

async function getWallet(token) {
  const client = createClient(token);
  const res = await client.get("/getWallet");
  return res.data;
}

async function getDepositAddress(token, currency) {
  const client = createClient(token);
  const res = await client.get(`/wallet/deposit?currency=${currency}`);
  return res.data;
}

// Step 1: Initiate any withdrawal — triggers OTP email
async function initiateWithdrawal(token, { walletCurrency, amount }) {
  const client = createClient(token);
  const res = await client.post("/withdraw/initiate", {
    walletCurrency,
    amount,
  });
  return res.data;
}

// Step 2a: Complete fiat (NGN) withdrawal with OTP
async function completeFiatWithdrawal(
  token,
  {
    walletCurrency,
    fiatCurrency,
    amount,
    otpCode,
    destinationAccountNumber,
    institutionCode,
    accountName,
  },
) {
  const client = createClient(token);
  const res = await client.post("/withdraw/fiatComplete", {
    walletCurrency,
    fiatCurrency,
    amount,
    otpCode,
    destinationAccountNumber,
    institutionCode,
    accountName,
  });
  return res.data;
}

// Step 2b: Complete crypto withdrawal with OTP
async function completeCryptoWithdrawal(
  token,
  { walletCurrency, amount, otpCode, externalCryptoAddress },
) {
  const client = createClient(token);
  const res = await client.post("/withdraw/cryptoComplete", {
    walletCurrency,
    amount,
    otpCode,
    externalCryptoAddress,
  });
  return res.data;
}

// Legacy aliases kept for any other callers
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
    // Drill into nested structures the Finstack API uses, e.g.:
    //   { message: "..." }  or  { data: { message: "..." } }  or  { error: "..." }
    const msg =
      data.message ||
      data.error ||
      (data.data && (data.data.message || data.data.error)) ||
      (typeof data === "string" ? data : null) ||
      err.message;
    return msg;
  }
  return err.message || "An unexpected error occurred. Please try again.";
}

module.exports = {
  register,
  resendVerification,
  login,
  getProfile,
  getDashboardBalances,
  getWallet,
  getDepositAddress,
  initiateWithdrawal,
  completeFiatWithdrawal,
  completeCryptoWithdrawal,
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
