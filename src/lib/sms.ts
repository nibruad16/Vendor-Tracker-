export async function sendPasswordResetCode(phone: string, code: string): Promise<void> {
  const message = `Your BAYN Vendor Tracker reset code is ${code}. It expires in 10 minutes.`;
  await sendSms(phone, message);
}

async function sendSms(phone: string, message: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER?.trim() || "mock";

  if (provider === "mock") {
    console.log(`[SMS mock] To ${phone}: ${message}`);
    return;
  }

  if (provider === "africastalking") {
    await sendViaAfricasTalking(phone, message);
    return;
  }

  throw new Error(`Unknown SMS_PROVIDER: ${provider}`);
}

async function sendViaAfricasTalking(phone: string, message: string): Promise<void> {
  const apiKey = process.env.AFRICASTALKING_API_KEY?.trim();
  const username = process.env.AFRICASTALKING_USERNAME?.trim();
  const from = process.env.AFRICASTALKING_SENDER_ID?.trim() || "BAYN";

  if (!apiKey || !username) {
    throw new Error("Africa's Talking credentials are not configured");
  }

  const body = new URLSearchParams({
    username,
    to: phone,
    message,
    from,
  });

  const response = await fetch("https://api.africastalking.com/version1/messaging", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      apiKey,
    },
    body,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Africa's Talking SMS failed: ${response.status} ${text}`);
  }
}
