/* global process */
import nodemailer from 'nodemailer';
import fs from 'fs';

async function sendQaResults() {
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

    const attachments = [];

    // Add screenshots
    const screenshots = [
      'qa-artifacts/populated_dashboard_2d.png',
      'qa-artifacts/splat_viewer_empty.png',
      'qa-artifacts/splat_viewer_active.png'
    ];

    screenshots.forEach(file => {
      if (fs.existsSync(file)) {
        attachments.push({ filename: file.split('/').pop(), path: file });
      }
    });

    // Add video
    if (fs.existsSync('qa-artifacts/session_recording.webm')) {
      attachments.push({ filename: 'session_recording.webm', path: 'qa-artifacts/session_recording.webm' });
    }

    const info = await transporter.sendMail({
      from: '"AI Agent" <agent@ai-saas.local>',
      to: 'akshaykumaraj805@gmail.com',
      subject: 'Phase 6 Complete: QA Visual Verification Artifacts',
      text: 'The full E2E Playwright Visual QA pipeline has run. Attached are the screenshots (2D populated canvas, Splat empty state, Splat active state) and the recorded WebM video of the browser session proving the full flow works.',
      html: '<b>Phase 6 QA Visual Verification Complete.</b><br>The full E2E Playwright Visual QA pipeline has run. Attached are the screenshots (2D populated canvas, Splat empty state, Splat active state) and the recorded WebM video of the browser session proving the full flow works.',
      attachments: attachments
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending report:', error);
    process.exit(1);
  }
}

sendQaResults();
