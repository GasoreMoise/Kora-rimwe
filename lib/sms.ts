import axios from 'axios'

export async function sendPindoSMS(to: string, text: string) {
  const token = process.env.PINDO_TOKEN
  const sender = process.env.PINDO_SENDER_ID || "Pindo" 

  if (!token) {
    console.error("❌ Pindo Token is missing in .env")
    return false
  }

  // --- FIX: FORMAT PHONE NUMBER ---
  // Convert "078..." to "+25078..."
  let formattedTo = to.trim()
  if (formattedTo.startsWith("07")) {
    formattedTo = "+250" + formattedTo.substring(1)
  }
  // If it doesn't start with 07 but doesn't have +250, you might want to handle that,
  // but for your app, inputs are guaranteed to be 07... by the validation in actions.ts.

  try {
    const response = await axios.post(
      "https://api.pindo.io/v1/sms/",
      {
        to: formattedTo, // <--- Send the formatted number
        text: text,
        sender: sender
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    )
    console.log("✅ SMS Sent:", response.data)
    return true
  } catch (error: any) {
    // Log the full error to help debug if it persists
    console.error("❌ SMS Failed:", error.response?.data || error.message)
    return false
  }
}