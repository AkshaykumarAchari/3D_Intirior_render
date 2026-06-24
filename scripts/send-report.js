import nodemailer from 'nodemailer';

async function sendReport() {
  const url = process.argv[2] || 'http://localhost:5173';

  // Create a test account if no SMTP user is provided
  let testAccount = null;
  if (!process.env.SMTP_USER) {
    testAccount = await nodemailer.createTestAccount();
  }

  // Create a reusable transporter object using the default SMTP transport
  // In a real scenario, these would be in environment variables
  let transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || (testAccount && testAccount.user),
      pass: process.env.SMTP_PASS || (testAccount && testAccount.pass),
    },
  });

  try {
    let info = await transporter.sendMail({
      from: '"AI SaaS Bot" <bot@aisaascity.com>',
      to: "akshaykumaraj805@gmail.com",
      subject: "Automated Status Report - Frontend Pipeline",
      text: `Hello,\n\nThe current frontend pipeline status update has been triggered.\nPreview URL / Local Environment: ${url}\n\nAll tasks running nominally.\n`,
      html: `<b>Hello,</b><br><br>The current frontend pipeline status update has been triggered.<br>Preview URL / Local Environment: <a href="${url}">${url}</a><br><br>All tasks running nominally.<br>`,
    });

    console.log("Message sent: %s", info.messageId);
    if (process.env.SMTP_HOST === undefined) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error("Error sending report:", error);
  }
}

sendReport();
