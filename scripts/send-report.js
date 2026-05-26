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

  const message = {
    from: '"Automated Agent" <agent@ai-saas.com>',
    to: "akshaykumaraj805@gmail.com",
    subject: "Automated Status Report - AI SaaS Frontend",
    text: "This is an automated status report indicating the current phase completion or blocking issues for the AI SaaS dashboard.",
    html: "<p>This is an automated status report indicating the current phase completion or blocking issues for the AI SaaS dashboard.</p>",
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
