export async function sendPindoSMS(to: string, text: string) {
  const token = process.env.PINDO_TOKEN
  const senderId = process.env.PINDO_SENDER_ID

  if (!token || !senderId) {
    console.error("❌ Pindo credentials missing in .env")
    return false
  }

  // 1. Format Phone Number (Pindo requires +250...)
  let formattedTo = to.trim()
  if (formattedTo.startsWith("07")) {
    formattedTo = "+250" + formattedTo.substring(1)
  }

  try {
    const response = await fetch('https://api.pindo.io/v1/sms/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: formattedTo,
        text: text,
        sender: senderId
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("❌ Pindo API Error:", errorData)
      return false
    }

    console.log(`✅ SMS Sent to ${formattedTo}`)
    return true

  } catch (error) {
    console.error("❌ Network/Server Error sending SMS:", error)
    return false
  }
}