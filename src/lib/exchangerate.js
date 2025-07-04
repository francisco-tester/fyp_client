import axios from "axios";

const EXCHANGE_RATE_API_KEY = import.meta.env.VITE_EXCHANGE_RATE_API_KEY;

export async function getFCFAToUSD() {
  try {
    const req_url = `https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_API_KEY}/latest/XAF`;
    const response = await axios.get(req_url);

    // Check for success
    if (response.data && response.data.result === "success") {
      // Example: convert 12000 XAF to USD
      // const base_price = 12000;
      // const USD_price = Math.round(base_price * response.data.conversion_rates.USD * 100) / 100;

      // Return just the USD rate for your app
      return response.data.conversion_rates.USD;
    } else {
      throw new Error("Exchange rate API did not return success");
    }
  } catch (err) {
    console.error("Exchange rate fetch failed:", err);
    /* return 600; */ // fallback
  }
}
