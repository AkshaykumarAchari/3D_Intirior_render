import nodemailer from 'nodemailer';

async function sendReport() {
  // Using ethereal email for testing purposes so we don't actually try to send real emails during execution without proper credentials.
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  // eslint-disable-next-line no-undef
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
    // eslint-disable-next-line no-undef
    process.exit(1);
  }
}

sendReport();
