import nodemailer from 'nodemailer';

async function sendReport() {
  let transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Using ethereal email for testing purposes so we don't actually try to send real emails during execution without proper credentials.
    const testAccount = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  const tunnelUrl = process.argv[2] || "http://localhost:5173";

  const message = {
    from: '"Automated Agent" <agent@ai-saas.com>',
    to: "akshaykumaraj805@gmail.com",
    subject: "🚀 YOUR LIVE SAAS MVP IS READY TO TEST",
    text: `Your live SaaS MVP is ready to test. You can access the public tunnel here: ${tunnelUrl}`,
    html: `<p>Your live SaaS MVP is ready to test. You can access the public tunnel here: <a href="${tunnelUrl}">${tunnelUrl}</a></p>`,
  };

  try {
    const info = await transporter.sendMail(message);
    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending report:", error);

    process.exit(1);
  }
}

sendReport();
