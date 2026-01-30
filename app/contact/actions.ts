'use server'

import nodemailer from 'nodemailer'

export async function sendContactMessage(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const message = formData.get('message') as string

  // Simple validation
  if (!name || !email || !message) {
    return { error: 'Uzuza imyirondoro yose (Fill all fields)' }
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    })

    const mailOptions = {
      from: process.env.GMAIL_USER, // Sender (Your App)
      to: 'info.korarimwe@gmail.com', // Receiver (You)
      replyTo: email, // So you can click "Reply" to answer the user
      subject: `New Message from ${name} (Kora1 Contact)`,
      text: `
        Name: ${name}
        Email: ${email}
        Phone: ${phone}
        
        Message:
        ${message}
      `,
      html: `
        <h3>Ubonye ubutumwa bwa Kora1 (New Contact)</h3>
        <p><strong>Izina:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <br/>
        <p><strong>Ubutumwa:</strong></p>
        <p style="background: #f4f4f4; padding: 10px; border-radius: 5px;">${message}</p>
      `
    }

    await transporter.sendMail(mailOptions)

    return { success: true }

  } catch (error) {
    console.error('Email Error:', error)
    return { error: 'Hari ikibazo. Ongera ugerageze.' }
  }
}