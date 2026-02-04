const axios = require("axios");

const normalizePhone = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length > 10 && digits.startsWith("91")) return digits;
  return null;
};

const sendViaTextlocal = async ({ phone, message }) => {
  const apiKey = process.env.TEXTLOCAL_API_KEY;
  const sender = process.env.TEXTLOCAL_SENDER;
  if (!apiKey || !sender) {
    throw new Error("SMS gateway not configured");
  }

  const numbers = normalizePhone(phone);
  if (!numbers) {
    throw new Error("Invalid phone number");
  }
  const payload = new URLSearchParams({
    apikey: apiKey,
    numbers,
    sender,
    message,
    unicode: "1",
  });

  const response = await axios.post(
    "https://api.textlocal.in/send/",
    payload.toString(),
    {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 15000,
    }
  );

  if (response.data?.status !== "success") {
    const reason =
      response.data?.errors?.[0]?.message ||
      response.data?.message ||
      "SMS failed";
    throw new Error(reason);
  }

  return { provider: "textlocal", response: response.data };
};

const normalizeMsg91Mobile = (raw, defaultCountry = "91") => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `${defaultCountry}${digits}`;
  if (digits.length > 10) return digits;
  return null;
};

const sendViaMsg91 = async ({ phone, message }) => {
  const authKey = process.env.MSG91_AUTH_KEY || process.env.TEXTLOCAL_API_KEY;
  const sender = process.env.MSG91_SENDER || process.env.TEXTLOCAL_SENDER;
  const route = process.env.MSG91_ROUTE || "4";
  const country = process.env.MSG91_COUNTRY || "";
  const dltTemplateId =
    process.env.MSG91_DLT_TE_ID || process.env.MSG91_TEMPLATE_ID || "";

  if (!authKey || !sender) {
    throw new Error("MSG91 credentials missing");
  }

  const mobile = normalizeMsg91Mobile(phone, country || "91");
  if (!mobile) {
    throw new Error("Invalid phone number");
  }

  const payload = new URLSearchParams({
    authkey: authKey,
    mobiles: mobile,
    message,
    sender,
    route,
  });

  if (country) {
    payload.append("country", country);
  }
  if (dltTemplateId) {
    payload.append("DLT_TE_ID", dltTemplateId);
  }

  const response = await axios.post(
    "https://control.msg91.com/api/sendhttp.php",
    payload.toString(),
    {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 15000,
    }
  );

  const body = String(response.data || "");
  if (
    response.status >= 400 ||
    body.toLowerCase().includes("error") ||
    body.toLowerCase().includes("invalid")
  ) {
    throw new Error(body || "MSG91 SMS failed");
  }

  return { provider: "msg91", response: body };
};

exports.sendSms = async ({ phone, message }) => {
  if (!phone) throw new Error("Phone is required");
  if (!message) throw new Error("Message is required");

  const provider = (process.env.SMS_PROVIDER || "textlocal").toLowerCase();
  if (provider === "msg91") {
    return sendViaMsg91({ phone, message });
  }
  if (provider === "textlocal") {
    return sendViaTextlocal({ phone, message });
  }

  throw new Error("Unsupported SMS provider");
};
