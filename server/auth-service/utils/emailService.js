import axios from 'axios';

const EMAIL_SERVICE_URL = process.env.EMAIL_SERVICE_URL || 'http://localhost:1008';

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const response = await axios.post(`${EMAIL_SERVICE_URL}/api/email/send`, {
      to,
      subject,
      html
    });

    if (response.data.success) {
      console.log('Email sent successfully via email service');
    } else {
      throw new Error(response.data.message || 'Failed to send email');
    }
  } catch (error) {
    console.error('Email sending error:', error.response?.data || error.message);
    throw new Error('Failed to send email');
  }
};
