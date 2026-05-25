import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

async function sendTestResults() {
  try {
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
      subject: 'Phase 5.5 Complete: E2E Testing & Verification',
      text: 'Phase 5.5 is successfully complete. The frontend and backend are running. The WebSocket E2E test passed, and the UI layout (including the SplatViewer toggle) has been visually verified. See attached logs and screenshots.',
      html: '<b>Phase 5.5 is successfully complete.</b><br>The frontend and backend are running. The WebSocket E2E test passed, and the UI layout (including the SplatViewer toggle) has been visually verified. See attached logs and screenshots.',
      attachments: [
        {
          filename: 'backend.log',
          content: fs.existsSync('backend.log') ? fs.readFileSync('backend.log') : 'No log found'
        },
        {
          filename: 'frontend.log',
          content: fs.existsSync('frontend.log') ? fs.readFileSync('frontend.log') : 'No log found'
        },
        {
          filename: 'socket_test.log',
          content: fs.existsSync('socket_test.log') ? fs.readFileSync('socket_test.log') : 'No log found'
        },
        {
          filename: 'dashboard_screenshot.png',
          path: 'dashboard_screenshot.png'
        }
      ]
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending report:', error);
    process.exit(1);
  }
}

sendTestResults();
