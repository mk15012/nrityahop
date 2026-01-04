import nodemailer from "nodemailer";

// Email configuration from environment variables
const EMAIL_HOST = process.env.EMAIL_HOST || "smtp.gmail.com";
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || "587");
const EMAIL_USER = process.env.EMAIL_USER || "";
const EMAIL_PASS = process.env.EMAIL_PASS || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "Nritya Hop <info@nrityahop.com>";

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: EMAIL_HOST,
    port: EMAIL_PORT,
    secure: EMAIL_PORT === 465, // true for 465, false for other ports
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
};

// Email templates
const templates = {
  // Welcome email for new users
  welcome: (name: string) => ({
    subject: "Welcome to Nritya Hop Dance Studio! 💃",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { color: white; margin: 0; font-size: 28px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #d4a574; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Nritya Hop!</h1>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p>Thank you for joining the Nritya Hop family! We're thrilled to have you with us on this beautiful journey of dance.</p>
            <p>At Nritya Hop, we believe dance is not just an art form – it's a way of expressing your soul. Whether you're here to learn Kathak, Bollywood, Contemporary, or any other dance style, we're committed to making your experience memorable.</p>
            <h3>What's Next?</h3>
            <ul>
              <li>📅 Check out our class schedule</li>
              <li>🎯 Book a free trial class</li>
              <li>💬 Connect with our instructors</li>
            </ul>
            <a href="https://nrityahop.com/schedule" class="button">View Class Schedule</a>
            <p>If you have any questions, feel free to reach out to us anytime!</p>
            <p>With love,<br><strong>Team Nritya Hop</strong></p>
          </div>
          <div class="footer">
            <p>Nritya Hop Dance Studio</p>
            <p>1st floor, Hiranandani Maitri Park, Sabari Samriddhi, 105/106<br>near Ratna Departmental Store, opp. to Union Park, Mumbai, Maharashtra 400071</p>
            <p>📞 +91 98765 43210 | ✉️ info@nrityahop.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Welcome to Nritya Hop!
      
      Dear ${name},
      
      Thank you for joining the Nritya Hop family! We're thrilled to have you with us on this beautiful journey of dance.
      
      What's Next?
      - Check out our class schedule
      - Book a free trial class
      - Connect with our instructors
      
      If you have any questions, feel free to reach out to us anytime!
      
      With love,
      Team Nritya Hop
      
      ---
      Nritya Hop Dance Studio
      1st floor, Hiranandani Maitri Park, Mumbai, Maharashtra 400071
      Phone: +91 98765 43210 | Email: info@nrityahop.com
    `,
  }),

  // Inquiry confirmation email
  inquiryConfirmation: (name: string, subject: string) => ({
    subject: "We've Received Your Inquiry - Nritya Hop",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .highlight { background: #fff3e6; padding: 15px; border-left: 4px solid #d4a574; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📩 Inquiry Received!</h1>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p>Thank you for reaching out to Nritya Hop Dance Studio! We've received your inquiry and our team will get back to you within 24-48 hours.</p>
            <div class="highlight">
              <strong>Your Inquiry:</strong> ${subject}
            </div>
            <p>In the meantime, feel free to:</p>
            <ul>
              <li>Browse our <a href="https://nrityahop.com/classes">dance classes</a></li>
              <li>Check our <a href="https://nrityahop.com/schedule">class schedule</a></li>
              <li>Follow us on social media for updates</li>
            </ul>
            <p>We look forward to connecting with you soon!</p>
            <p>Warm regards,<br><strong>Team Nritya Hop</strong></p>
          </div>
          <div class="footer">
            <p>Nritya Hop Dance Studio | Mumbai, Maharashtra</p>
            <p>📞 +91 98765 43210 | ✉️ info@nrityahop.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Inquiry Received!
      
      Dear ${name},
      
      Thank you for reaching out to Nritya Hop Dance Studio! We've received your inquiry and our team will get back to you within 24-48 hours.
      
      Your Inquiry: ${subject}
      
      We look forward to connecting with you soon!
      
      Warm regards,
      Team Nritya Hop
    `,
  }),

  // Admin notification for new inquiry
  inquiryNotification: (inquiry: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) => ({
    subject: `New Inquiry: ${inquiry.subject}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #1a1a2e; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { color: #d4a574; margin: 0; font-size: 20px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .field { margin-bottom: 15px; }
          .field label { font-weight: bold; color: #666; }
          .field p { margin: 5px 0; background: white; padding: 10px; border-radius: 5px; }
          .message-box { background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #d4a574; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📬 New Contact Form Submission</h1>
          </div>
          <div class="content">
            <div class="field">
              <label>Name:</label>
              <p>${inquiry.name}</p>
            </div>
            <div class="field">
              <label>Email:</label>
              <p><a href="mailto:${inquiry.email}">${inquiry.email}</a></p>
            </div>
            ${inquiry.phone ? `
            <div class="field">
              <label>Phone:</label>
              <p><a href="tel:${inquiry.phone}">${inquiry.phone}</a></p>
            </div>
            ` : ''}
            <div class="field">
              <label>Subject:</label>
              <p>${inquiry.subject}</p>
            </div>
            <div class="field">
              <label>Message:</label>
              <div class="message-box">${inquiry.message}</div>
            </div>
            <p style="margin-top: 20px; color: #666; font-size: 12px;">
              This inquiry was submitted via the Nritya Hop website contact form.
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      New Contact Form Submission
      
      Name: ${inquiry.name}
      Email: ${inquiry.email}
      Phone: ${inquiry.phone || 'Not provided'}
      Subject: ${inquiry.subject}
      
      Message:
      ${inquiry.message}
    `,
  }),

  // Password reset email
  passwordReset: (name: string, resetLink: string) => ({
    subject: "Reset Your Password - Nritya Hop",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #d4a574; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p>We received a request to reset your password for your Nritya Hop account. Click the button below to set a new password:</p>
            <p style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </p>
            <div class="warning">
              <strong>⚠️ Important:</strong> This link will expire in 1 hour. If you didn't request this reset, please ignore this email or contact us if you have concerns.
            </div>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; font-size: 12px; color: #666;">${resetLink}</p>
            <p>Stay dancing!<br><strong>Team Nritya Hop</strong></p>
          </div>
          <div class="footer">
            <p>Nritya Hop Dance Studio | Mumbai, Maharashtra</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Password Reset Request
      
      Dear ${name},
      
      We received a request to reset your password. Click the link below to set a new password:
      
      ${resetLink}
      
      This link will expire in 1 hour.
      
      If you didn't request this reset, please ignore this email.
      
      Team Nritya Hop
    `,
  }),

  // Trial booking confirmation
  trialBooking: (name: string, className: string, date: string, time: string) => ({
    subject: `Trial Class Booked: ${className} - Nritya Hop`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border: 2px solid #d4a574; }
          .booking-details h3 { color: #d4a574; margin-top: 0; }
          .detail-row { display: flex; margin: 10px 0; }
          .detail-label { font-weight: bold; width: 100px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Trial Class Confirmed!</h1>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p>Great news! Your trial class has been booked. We can't wait to dance with you!</p>
            <div class="booking-details">
              <h3>📋 Booking Details</h3>
              <div class="detail-row">
                <span class="detail-label">Class:</span>
                <span>${className}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span>${date}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time:</span>
                <span>${time}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Location:</span>
                <span>Nritya Hop Studio, Hiranandani Maitri Park, Mumbai</span>
              </div>
            </div>
            <h3>📝 What to Bring:</h3>
            <ul>
              <li>Comfortable clothing</li>
              <li>Water bottle</li>
              <li>Positive energy! 💫</li>
            </ul>
            <p>Please arrive 10 minutes early to complete registration.</p>
            <p>See you on the dance floor!<br><strong>Team Nritya Hop</strong></p>
          </div>
          <div class="footer">
            <p>Need to reschedule? Contact us at +91 98765 43210</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Trial Class Confirmed!
      
      Dear ${name},
      
      Your trial class has been booked!
      
      Booking Details:
      - Class: ${className}
      - Date: ${date}
      - Time: ${time}
      - Location: Nritya Hop Studio, Hiranandani Maitri Park, Mumbai
      
      What to Bring:
      - Comfortable clothing
      - Water bottle
      - Positive energy!
      
      Please arrive 10 minutes early.
      
      See you on the dance floor!
      Team Nritya Hop
    `,
  }),
};

// Send email function
export const sendEmail = async (
  to: string,
  template: keyof typeof templates,
  ...args: any[]
): Promise<boolean> => {
  try {
    // Check if email is configured
    if (!EMAIL_USER || !EMAIL_PASS) {
      console.warn("Email not configured. Skipping email send.");
      console.log(`Would send ${template} email to: ${to}`);
      return false;
    }

    const transporter = createTransporter();
    const emailContent = (templates[template] as Function)(...args);

    const mailOptions = {
      from: EMAIL_FROM,
      to,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${template} to ${to}`);
    return true;
  } catch (error) {
    console.error(`Failed to send email: ${template} to ${to}`, error);
    return false;
  }
};

// Send email to admin
export const sendAdminEmail = async (
  template: keyof typeof templates,
  ...args: any[]
): Promise<boolean> => {
  const adminEmail = process.env.ADMIN_EMAIL || EMAIL_USER;
  return sendEmail(adminEmail, template, ...args);
};

// Export templates for type checking
export type EmailTemplate = keyof typeof templates;


