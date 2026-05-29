const nodemailer = require('nodemailer');

function buildTransport() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === 'true';
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    // If any required config is missing, return null so we can fall back to console logging
    if (!host || !user || !pass) {
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
            user,
            pass
        }
    });
}

async function sendPasswordResetEmail({ toEmail, userName, resetLink }) {
    const transporter = buildTransport();
    const from = process.env.SMTP_FROM || 'no-reply@example.com';
    const safeName = userName || 'there';

    const subject = 'Reset your password';
    const text = [
        `Hi ${safeName},`,
        '',
        'We received a request to reset your password.',
        'Use the link below to set a new password:',
        resetLink,
        '',
        'This link expires in 15 minutes and can be used only once.',
        'If you did not request this, you can ignore this email.'
    ].join('\n');

    const html = `
        <p>Hi ${safeName},</p>
        <p>We received a request to reset your password.</p>
        <p><strong>Reset link:</strong> <a href="${resetLink}">${resetLink}</a></p>
        <p>This link expires in 15 minutes and can be used only once.</p>
        <p>If you did not request this, you can ignore this email.</p>
    `;

    if (!transporter) {
        console.warn('Email not configured. Reset link:', resetLink);
        return;
    }

    await transporter.sendMail({
        from,
        to: toEmail,
        subject,
        text,
        html
    });
}

module.exports = { sendPasswordResetEmail };
