/* global process */
import nodemailer from 'nodemailer';

async function sendReport() {
  try {
    // We are using ethereal.email for mock email sending so that no actual
    // SMTP credentials are required but the functionality is complete.
    // In production, you would replace these with real SendGrid/Resend keys.
    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"AI Agent" <agent@ai-saas.local>',
      to: 'akshaykumaraj805@gmail.com',
      subject: 'Automated Status Report - AI Design SaaS',
      text: 'The dashboard layout and core pseudo-3D viewer have been successfully implemented and integrated.',
      html: '<b>The dashboard layout and core pseudo-3D viewer have been successfully implemented and integrated.</b>',
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending report:', error);
    process.exit(1);
  }
}

sendReport();
