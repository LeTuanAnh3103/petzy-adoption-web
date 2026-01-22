const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[Email Service] EMAIL_USER or EMAIL_PASS not configured. Email notifications disabled.');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email notification when someone answers a question
exports.sendNewAnswerNotification = async (question, answerAuthor, subscribers) => {
  const transporter = createTransporter();
  if (!transporter) return;

  try {
    // Get unique subscriber emails (exclude answer author)
    const subscriberEmails = subscribers
      .filter(sub => sub._id.toString() !== answerAuthor._id.toString())
      .map(sub => sub.email)
      .filter(email => email); // Filter out null/undefined

    if (subscriberEmails.length === 0) return;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: subscriberEmails.join(','),
      subject: `New answer to: "${question.title}"`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4caf50;">New Answer Posted</h2>
          <p><strong>${answerAuthor.name}</strong> has posted a new answer to a question you're following:</p>
          
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">${question.title}</h3>
          </div>
          
          <p style="margin: 20px 0;">
            <a href="http://localhost:5173/qa/${question._id}" 
               style="background: #4caf50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Answer
            </a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            You received this email because you subscribed to notifications for this question.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`[Email Service] New answer notification sent to ${subscriberEmails.length} subscribers`);
  } catch (error) {
    console.error('[Email Service] Error sending new answer notification:', error);
  }
};

// Send email notification when someone replies to an answer
exports.sendNewReplyNotification = async (question, reply, answerAuthor) => {
  const transporter = createTransporter();
  if (!transporter || !answerAuthor.email) return;

  try {
    // Don't send email if replying to yourself
    if (reply.author._id.toString() === answerAuthor._id.toString()) return;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: answerAuthor.email,
      subject: `New reply to your answer on: "${question.title}"`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2196f3;">New Reply to Your Answer</h2>
          <p><strong>${reply.author.name}</strong> has replied to your answer:</p>
          
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #666;">Question:</h4>
            <p style="margin: 5px 0;">${question.title}</p>
          </div>
          
          <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #1976d2;">Reply:</h4>
            <p style="margin: 5px 0;">${reply.content}</p>
          </div>
          
          <p style="margin: 20px 0;">
            <a href="http://localhost:5173/qa/${question._id}" 
               style="background: #2196f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Reply
            </a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            You received this email because someone replied to your answer.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Reply notification sent to ${answerAuthor.email}`);
  } catch (error) {
    console.error('[Email Service] Error sending reply notification:', error);
  }
};

// Generic send email function
exports.sendEmail = async (to, subject, htmlContent) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Email Service] Email service not configured');
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('[Email Service] Error sending email:', error);
    return false;
  }
};
