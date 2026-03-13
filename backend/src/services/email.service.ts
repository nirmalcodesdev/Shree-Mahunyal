import nodemailer, { Transporter } from 'nodemailer';
import logger from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private transporter: Transporter | null = null;
  private isConfigured: boolean = false;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;

    // Check if email configuration is available
    if (!smtpHost || !smtpUser || !smtpPassword || smtpUser === 'your-email@gmail.com') {
      logger.warn('Email service not configured. Email notifications will be logged only.');
      this.isConfigured = false;
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
        auth: {
          user: smtpUser,
          pass: smtpPassword,
        },
      });

      this.isConfigured = true;
      logger.info('Email service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
      this.isConfigured = false;
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const emailFrom = process.env.EMAIL_FROM || 'noreply@sms.edu.np';

      // If not configured, just log the email
      if (!this.isConfigured || !this.transporter) {
        logger.info('Email would be sent (service not configured):', {
          from: emailFrom,
          to: options.to,
          subject: options.subject,
        });
        console.log('\n=== EMAIL NOTIFICATION (NOT SENT) ===');
        console.log(`To: ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Body:\n${options.text || 'HTML email'}`);
        console.log('=====================================\n');
        return true; // Return true for development
      }

      // Send actual email
      const mailOptions = {
        from: `${process.env.SCHOOL_NAME || 'School Management System'} <${emailFrom}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info('Email sent successfully:', {
        messageId: info.messageId,
        to: options.to,
        subject: options.subject,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send email:', error);
      return false;
    }
  }

  // Template for admission received confirmation
  async sendAdmissionReceivedEmail(data: {
    applicantName: string;
    email: string;
    applyingForClass: string;
    stream?: string;
    applicationId: string;
  }): Promise<boolean> {
    const subject = 'Admission Application Received - Mahunyal School';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admission Application Received</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
          .highlight { color: #667eea; font-weight: bold; }
          .ref-number { font-size: 24px; font-weight: bold; color: #667eea; font-family: monospace; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">✓ Application Received!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for applying to Mahunyal School</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.applicantName}</strong>,</p>
            
            <p>Thank you for submitting your admission application to <strong>Mahunyal School</strong>. We have successfully received your application and it is now under review by our admissions committee.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Application Details:</h3>
              <p><strong>Applicant Name:</strong> ${data.applicantName}</p>
              <p><strong>Applying For:</strong> Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}</p>
              <p><strong>Application Reference Number:</strong><br/>
              <span class="ref-number">${data.applicationId}</span></p>
              <p><strong>Status:</strong> <span style="color: #f59e0b;">Pending Review</span></p>
            </div>
            
            <h3>What Happens Next?</h3>
            <ul>
              <li>Our admissions team will carefully review your application</li>
              <li>We will verify all submitted information and documents</li>
              <li>You will receive an email notification once your application is reviewed</li>
              <li>The review process typically takes 3-5 business days</li>
            </ul>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107; margin: 20px 0;">
              <strong>📌 Important:</strong> Please save your application reference number for future correspondence.
            </div>
            
            <h3>Need Help?</h3>
            <p>If you have any questions or need to update your application, please contact us:</p>
            <p>
              📧 Email: admissions@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.applicantName},

Thank you for submitting your admission application to Mahunyal School. We have successfully received your application.

Application Details:
- Applicant Name: ${data.applicantName}
- Applying For: Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}
- Reference Number: ${data.applicationId}
- Status: Pending Review

What Happens Next?
- Our admissions team will carefully review your application
- We will verify all submitted information and documents
- You will receive an email notification once your application is reviewed
- The review process typically takes 3-5 business days

Please save your application reference number for future correspondence.

Need Help?
Email: admissions@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Best regards,
Mahunyal School Admissions Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for admission acceptance
  async sendAdmissionAcceptedEmail(data: {
    applicantName: string;
    email: string;
    applyingForClass: string;
    stream?: string;
    applicationId: string;
    remarks?: string;
  }): Promise<boolean> {
    const subject = '🎉 Congratulations! Admission Application Accepted - Mahunyal School';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admission Application Accepted</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .success-box { background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .button { display: inline-block; padding: 12px 30px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 32px;">🎉 Congratulations!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 18px;">Your Application Has Been Accepted</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.applicantName}</strong>,</p>
            
            <div class="success-box">
              <h2 style="margin-top: 0; color: #059669;">✓ Application Accepted!</h2>
              <p style="margin: 0;">We are pleased to inform you that your admission application to <strong>Mahunyal School</strong> has been <strong>ACCEPTED</strong>!</p>
            </div>
            
            <p>Welcome to the Mahunyal School family! We are excited to have you join us for the academic journey ahead.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Admission Details:</h3>
              <p><strong>Student Name:</strong> ${data.applicantName}</p>
              <p><strong>Class:</strong> Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}</p>
              <p><strong>Application Reference:</strong> ${data.applicationId}</p>
              ${data.remarks ? `<p><strong>Remarks:</strong> ${data.remarks}</p>` : ''}
            </div>
            
            <h3>Next Steps:</h3>
            <ol>
              <li><strong>Complete Registration:</strong> Visit our school office with required documents</li>
              <li><strong>Fee Payment:</strong> Pay the admission and tuition fees</li>
              <li><strong>Document Submission:</strong> Submit original documents for verification</li>
              <li><strong>Collect ID Card:</strong> Your student ID card will be issued after registration</li>
            </ol>
            
            <h3>Required Documents:</h3>
            <ul>
              <li>Birth certificate (original and photocopy)</li>
              <li>Transfer certificate from previous school (if applicable)</li>
              <li>Character certificate</li>
              <li>Recent passport-size photographs (4 copies)</li>
              <li>Guardian's citizenship copy</li>
            </ul>
            
            <div style="background: #dbeafe; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
              <strong>📅 Important:</strong> Please complete your registration within 7 days to secure your admission.
            </div>
            
            <h3>Contact Information:</h3>
            <p>
              📧 Email: admissions@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              📍 Address: Mahunyal School, Kathmandu, Nepal<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
            
            <p style="margin-top: 30px;">We look forward to welcoming you to Mahunyal School!</p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.applicantName},

CONGRATULATIONS! Your Application Has Been Accepted!

We are pleased to inform you that your admission application to Mahunyal School has been ACCEPTED!

Admission Details:
- Student Name: ${data.applicantName}
- Class: Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}
- Application Reference: ${data.applicationId}
${data.remarks ? `- Remarks: ${data.remarks}` : ''}

Next Steps:
1. Complete Registration: Visit our school office with required documents
2. Fee Payment: Pay the admission and tuition fees
3. Document Submission: Submit original documents for verification
4. Collect ID Card: Your student ID card will be issued after registration

Required Documents:
- Birth certificate (original and photocopy)
- Transfer certificate from previous school (if applicable)
- Character certificate
- Recent passport-size photographs (4 copies)
- Guardian's citizenship copy

IMPORTANT: Please complete your registration within 7 days to secure your admission.

Contact Information:
Email: admissions@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Address: Mahunyal School, Kathmandu, Nepal
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

We look forward to welcoming you to Mahunyal School!

Best regards,
Mahunyal School Admissions Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for admission rejection
  async sendAdmissionRejectedEmail(data: {
    applicantName: string;
    email: string;
    applyingForClass: string;
    stream?: string;
    applicationId: string;
    remarks?: string;
  }): Promise<boolean> {
    const subject = 'Admission Application Status - Mahunyal School';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admission Application Status</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #64748b 0%, #475569 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">Admission Application Status</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Mahunyal School</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.applicantName}</strong>,</p>
            
            <p>Thank you for your interest in Mahunyal School and for taking the time to submit your admission application for <strong>${data.applyingForClass}</strong>.</p>
            
            <p>After careful review and consideration of all applications, we regret to inform you that we are unable to offer you admission at this time. This decision was difficult as we received many qualified applications for limited seats.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Application Details:</h3>
              <p><strong>Applicant Name:</strong> ${data.applicantName}</p>
              <p><strong>Applied For:</strong> Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}</p>
              <p><strong>Application Reference:</strong> ${data.applicationId}</p>
              ${data.remarks ? `<p><strong>Remarks:</strong> ${data.remarks}</p>` : ''}
            </div>
            
            <p>We encourage you to:</p>
            <ul>
              <li>Apply again in the next admission cycle</li>
              <li>Consider other grade levels that may have availability</li>
              <li>Contact our admissions office for feedback on strengthening your application</li>
            </ul>
            
            <div style="background: #dbeafe; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
              <strong>Note:</strong> This decision is specific to this application cycle only. We welcome you to reapply in the future.
            </div>
            
            <h3>Contact Information:</h3>
            <p>
              📧 Email: admissions@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
            
            <p style="margin-top: 30px;">We wish you all the best in your educational journey.</p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.applicantName},

Thank you for your interest in Mahunyal School and for taking the time to submit your admission application for ${data.applyingForClass}.

After careful review and consideration of all applications, we regret to inform you that we are unable to offer you admission at this time.

Application Details:
- Applicant Name: ${data.applicantName}
- Applied For: Class ${data.applyingForClass}${data.stream ? ` - ${data.stream} Stream` : ''}
- Application Reference: ${data.applicationId}
${data.remarks ? `- Remarks: ${data.remarks}` : ''}

We encourage you to:
- Apply again in the next admission cycle
- Consider other grade levels that may have availability
- Contact our admissions office for feedback on strengthening your application

Note: This decision is specific to this application cycle only. We welcome you to reapply in the future.

Contact Information:
Email: admissions@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

We wish you all the best in your educational journey.

Best regards,
Mahunyal School Admissions Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for student account creation
  async sendStudentAccountCreatedEmail(data: {
    studentName: string;
    email: string;
    studentId: string;
    password: string;
    class: string;
    stream?: string;
    section?: string;
    rollNumber?: number;
  }): Promise<boolean> {
    const subject = '🎓 Student Portal Account Created - Mahunyal School';
    const portalUrl = process.env.FRONTEND_URL || 'http://localhost:8080';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Student Portal Account Created</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .credentials-box { background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
          .credential-item { background: white; padding: 12px; margin: 8px 0; border-radius: 5px; font-family: monospace; font-size: 16px; }
          .warning-box { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🎓 Welcome to Student Portal!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your Account Has Been Created</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.studentName}</strong>,</p>
            
            <p>Congratulations! Your student portal account for <strong>Mahunyal School</strong> has been successfully created. You can now access your academic information, results, assignments, and more through our online portal.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Your Details:</h3>
              <p><strong>Student Name:</strong> ${data.studentName}</p>
              <p><strong>Student ID:</strong> ${data.studentId}</p>
              <p><strong>Class:</strong> ${data.class}${data.stream ? ` - ${data.stream} Stream` : ''}${data.section ? ` (Section ${data.section})` : ''}</p>
              ${data.rollNumber ? `<p><strong>Roll Number:</strong> ${data.rollNumber}</p>` : ''}
            </div>
            
            <div class="credentials-box">
              <h3 style="margin-top: 0; color: #1e40af;">🔐 Your Login Credentials</h3>
              <p style="margin-bottom: 15px;"><strong>Portal URL:</strong><br/>
              <a href="${portalUrl}/login" style="color: #667eea; text-decoration: none;">${portalUrl}/login</a></p>
              
              <div class="credential-item">
                <strong>Email:</strong> ${data.email}
              </div>
              <div class="credential-item">
                <strong>Password:</strong> ${data.password}
              </div>
            </div>
            
            <div class="warning-box">
              <strong>⚠️ IMPORTANT - Security Notice:</strong>
              <ul style="margin: 10px 0;">
                <li>This is a <strong>temporary password</strong> generated by the system</li>
                <li>Please <strong>change your password</strong> immediately after your first login</li>
                <li>Do not share your credentials with anyone</li>
                <li>Keep this email secure or delete it after changing your password</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${portalUrl}/login" class="button" style="color: white; text-decoration: none;">
                🚀 Login to Student Portal
              </a>
            </div>
            
            <h3>What You Can Do in the Portal:</h3>
            <ul>
              <li>📊 <strong>View Results:</strong> Check your exam results and performance</li>
              <li>📚 <strong>Access Library:</strong> Download study materials and resources</li>
              <li>📝 <strong>Assignments:</strong> View and submit homework</li>
              <li>📅 <strong>Exam Schedule:</strong> Check upcoming examination timetables</li>
              <li>📢 <strong>Notices:</strong> Stay updated with school announcements</li>
              <li>💰 <strong>Fee Status:</strong> View your fee payment details</li>
              <li>👤 <strong>Profile:</strong> Update your personal information</li>
            </ul>
            
            <h3>Need Help?</h3>
            <p>If you have any issues logging in or need assistance with the portal:</p>
            <p>
              📧 Email: support@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
            
            <div style="background: #d1fae5; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
              <strong>💡 Pro Tip:</strong> Bookmark the portal URL and check it regularly for updates and new announcements!
            </div>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.studentName},

Congratulations! Your student portal account for Mahunyal School has been successfully created.

Your Details:
- Student Name: ${data.studentName}
- Student ID: ${data.studentId}
- Class: ${data.class}${data.stream ? ` - ${data.stream} Stream` : ''}${data.section ? ` (Section ${data.section})` : ''}
${data.rollNumber ? `- Roll Number: ${data.rollNumber}` : ''}

🔐 YOUR LOGIN CREDENTIALS
Portal URL: ${portalUrl}/login
Email: ${data.email}
Password: ${data.password}

⚠️ IMPORTANT - Security Notice:
- This is a temporary password generated by the system
- Please change your password immediately after your first login
- Do not share your credentials with anyone
- Keep this email secure or delete it after changing your password

What You Can Do in the Portal:
- View Results: Check your exam results and performance
- Access Library: Download study materials and resources
- Assignments: View and submit homework
- Exam Schedule: Check upcoming examination timetables
- Notices: Stay updated with school announcements
- Fee Status: View your fee payment details
- Profile: Update your personal information

Need Help?
Email: support@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Pro Tip: Bookmark the portal URL and check it regularly for updates!

Best regards,
Mahunyal School IT Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for password reset request (forgot password)
  async sendPasswordResetEmail(data: {
    email: string;
    name: string;
    token: string;
  }): Promise<boolean> {
    const subject = '🔐 Password Reset Request - Mahunyal School';
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/reset-password?token=${data.token}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Request</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .button { display: inline-block; padding: 14px 32px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .warning-box { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          .info-box { background: #dbeafe; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .token-box { background: white; padding: 15px; border-radius: 5px; font-family: monospace; font-size: 14px; word-break: break-all; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🔐 Password Reset Request</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Mahunyal School Student Portal</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.name}</strong>,</p>
            
            <p>We received a request to reset your password for your Mahunyal School student portal account.</p>
            
            <p>If you made this request, click the button below to reset your password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" class="button" style="color: white; text-decoration: none;">
                Reset My Password
              </a>
            </div>
            
            <div class="info-box">
              <p style="margin: 0;"><strong>⏱️ This link will expire in 1 hour</strong></p>
              <p style="margin: 5px 0 0 0; font-size: 14px;">Please use it as soon as possible.</p>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <div class="token-box">
              ${resetUrl}
            </div>
            
            <div class="warning-box">
              <strong>⚠️ Security Notice:</strong>
              <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
                <li>If you didn't request this password reset, please ignore this email</li>
                <li>Your password will remain unchanged</li>
                <li>Never share your password reset link with anyone</li>
                <li>Our team will never ask for your password</li>
              </ul>
            </div>
            
            <h3>Need Help?</h3>
            <p>If you're having trouble or didn't request this reset:</p>
            <p>
              📧 Email: support@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.name},

We received a request to reset your password for your Mahunyal School student portal account.

If you made this request, click the link below to reset your password:
${resetUrl}

⏱️ This link will expire in 1 hour

Security Notice:
- If you didn't request this password reset, please ignore this email
- Your password will remain unchanged
- Never share your password reset link with anyone
- Our team will never ask for your password

Need Help?
Email: support@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Best regards,
Mahunyal School IT Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for password reset by admin
  async sendPasswordResetByAdminEmail(data: {
    email: string;
    name: string;
    password: string;
    studentId: string;
    class: string;
    stream?: string;
  }): Promise<boolean> {
    const subject = '🔐 Your Password Has Been Reset - Mahunyal School';
    const portalUrl = process.env.FRONTEND_URL || 'http://localhost:8080';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset by Administrator</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .credentials-box { background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
          .credential-item { background: white; padding: 12px; margin: 8px 0; border-radius: 5px; font-family: monospace; font-size: 16px; }
          .warning-box { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🔐 Password Reset</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your password has been reset by an administrator</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.name}</strong>,</p>
            
            <p>Your student portal password has been reset by a school administrator. This may have been done at your request or for security reasons.</p>
            
            <p><strong>Student ID:</strong> ${data.studentId}<br/>
            <strong>Class:</strong> ${data.class}${data.stream ? ` - ${data.stream} Stream` : ''}</p>
            
            <div class="credentials-box">
              <h3 style="margin-top: 0; color: #1e40af;">🔐 Your New Login Credentials</h3>
              <p style="margin-bottom: 15px;"><strong>Portal URL:</strong><br/>
              <a href="${portalUrl}/login" style="color: #667eea; text-decoration: none;">${portalUrl}/login</a></p>
              
              <div class="credential-item">
                <strong>Email:</strong> ${data.email}
              </div>
              <div class="credential-item">
                <strong>New Password:</strong> ${data.password}
              </div>
            </div>
            
            <div class="warning-box">
              <strong>⚠️ IMPORTANT - Change Your Password:</strong>
              <ul style="margin: 10px 0;">
                <li>This is a <strong>temporary password</strong></li>
                <li>Please <strong>login immediately</strong> and change your password</li>
                <li>Choose a strong, unique password</li>
                <li>Do not share your password with anyone</li>
                <li>Delete this email after changing your password</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${portalUrl}/login" class="button" style="color: white; text-decoration: none;">
                🚀 Login to Portal
              </a>
            </div>
            
            <h3>Didn't Request This?</h3>
            <p>If you didn't ask for a password reset, please contact the school administration immediately:</p>
            <p>
              📧 Email: support@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.name},

Your student portal password has been reset by a school administrator.

Student ID: ${data.studentId}
Class: ${data.class}${data.stream ? ` - ${data.stream} Stream` : ''}

🔐 YOUR NEW LOGIN CREDENTIALS
Portal URL: ${portalUrl}/login
Email: ${data.email}
New Password: ${data.password}

⚠️ IMPORTANT - Change Your Password:
- This is a temporary password
- Please login immediately and change your password
- Choose a strong, unique password
- Do not share your password with anyone
- Delete this email after changing your password

Didn't Request This?
If you didn't ask for a password reset, please contact school administration immediately.

Email: support@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Best regards,
Mahunyal School IT Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for password change OTP
  async sendPasswordChangeOTPEmail(data: {
    email: string;
    name: string;
    otp: string;
  }): Promise<boolean> {
    const subject = '🔐 Password Change Verification Code - Mahunyal School';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Change OTP</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .otp-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center; }
          .otp-code { font-size: 42px; font-weight: bold; color: white; letter-spacing: 8px; font-family: monospace; }
          .warning-box { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          .info-box { background: #dbeafe; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🔐 Password Change Request</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Verification Code</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.name}</strong>,</p>
            
            <p>You have requested to change your password. To proceed, please use the verification code below:</p>
            
            <div class="otp-box">
              <p style="margin: 0 0 10px 0; color: white; font-size: 14px; opacity: 0.9;">Your Verification Code</p>
              <div class="otp-code">${data.otp}</div>
              <p style="margin: 10px 0 0 0; color: white; font-size: 12px; opacity: 0.8;">Valid for 10 minutes</p>
            </div>
            
            <div class="info-box">
              <strong>📝 How to use this code:</strong>
              <ol style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
                <li>Go to the Change Password page</li>
                <li>Enter this 6-digit verification code</li>
                <li>Enter your new password</li>
                <li>Click "Change Password"</li>
              </ol>
            </div>
            
            <div class="warning-box">
              <strong>⚠️ Security Notice:</strong>
              <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
                <li><strong>Valid for 10 minutes only</strong></li>
                <li>You have <strong>3 attempts</strong> to enter the correct code</li>
                <li>If you didn't request this, ignore this email</li>
                <li>Never share this code with anyone</li>
                <li>School staff will never ask for this code</li>
              </ul>
            </div>
            
            <h3>Need Help?</h3>
            <p>If you didn't request a password change or need assistance:</p>
            <p>
              📧 Email: support@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.name},

You have requested to change your password. To proceed, please use the verification code below:

YOUR VERIFICATION CODE: ${data.otp}

Valid for 10 minutes

How to use this code:
1. Go to the Change Password page
2. Enter this 6-digit verification code
3. Enter your new password
4. Click "Change Password"

Security Notice:
- Valid for 10 minutes only
- You have 3 attempts to enter the correct code
- If you didn't request this, ignore this email
- Never share this code with anyone

Need Help?
Email: support@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Best regards,
Mahunyal School IT Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Template for password change confirmation
  async sendPasswordChangedConfirmationEmail(data: {
    email: string;
    name: string;
  }): Promise<boolean> {
    const subject = '✅ Password Changed Successfully - Mahunyal School';
    const portalUrl = process.env.FRONTEND_URL || 'http://localhost:8080';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Changed</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
          .success-box { background: #d1fae5; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0; text-align: center; }
          .warning-box { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          .button { display: inline-block; padding: 12px 30px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">✅ Password Changed Successfully</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your account is secure</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.name}</strong>,</p>
            
            <div class="success-box">
              <h2 style="margin: 0 0 10px 0; color: #059669;">🎉 Password Updated!</h2>
              <p style="margin: 0; color: #065f46;">Your password has been changed successfully.</p>
            </div>
            
            <p>Your student portal password was changed on <strong>${new Date().toLocaleString()}</strong>.</p>
            
            <p>You can now login to the student portal using your new password.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${portalUrl}/login" class="button" style="color: white; text-decoration: none;">
                🚀 Login to Portal
              </a>
            </div>
            
            <div class="warning-box">
              <strong>⚠️ Didn't make this change?</strong>
              <p style="margin: 10px 0 0 0; font-size: 14px;">
                If you did not change your password, please contact school administration immediately. 
                Your account may have been compromised.
              </p>
            </div>
            
            <h3>Security Tips:</h3>
            <ul style="font-size: 14px;">
              <li>Don't share your password with anyone</li>
              <li>Use a unique password for your student portal</li>
              <li>Change your password regularly</li>
              <li>Don't use the same password on multiple sites</li>
            </ul>
            
            <h3>Need Help?</h3>
            <p>If you need assistance or have concerns:</p>
            <p>
              📧 Email: support@mahunyal.edu.np<br/>
              📞 Phone: +977-1-XXXXXXX<br/>
              🕒 Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Mahunyal School</strong></p>
            <p>Building Future Leaders Through Quality Education</p>
            <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Dear ${data.name},

✅ PASSWORD CHANGED SUCCESSFULLY

Your student portal password was changed on ${new Date().toLocaleString()}.

You can now login to the student portal using your new password.

Portal URL: ${portalUrl}/login

⚠️ Didn't make this change?
If you did not change your password, please contact school administration immediately.

Security Tips:
- Don't share your password with anyone
- Use a unique password for your student portal
- Change your password regularly
- Don't use the same password on multiple sites

Need Help?
Email: support@mahunyal.edu.np
Phone: +977-1-XXXXXXX
Office Hours: 10:00 AM - 4:00 PM (Sunday to Friday)

Best regards,
Mahunyal School IT Team
    `;

    return this.sendEmail({
      to: data.email,
      subject,
      html,
      text,
    });
  }

  // Admin notification for new admission
  async sendAdminNotificationEmail(data: {
    applicantName: string;
    applyingForClass: string;
    applicationId: string;
    email: string;
    phone: string;
  }): Promise<boolean> {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@sms.edu.np';
    const subject = `🔔 New Admission Application - ${data.applicantName}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Admission Application</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: #667eea; color: white; padding: 20px; text-align: center; }
          .content { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; }
          .info-row { padding: 10px; border-bottom: 1px solid #e0e0e0; }
          .label { font-weight: bold; color: #667eea; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2 style="margin: 0;">🔔 New Admission Application</h2>
          </div>
          
          <div class="content">
            <p>A new admission application has been submitted and requires review.</p>
            
            <div class="info-row">
              <span class="label">Applicant Name:</span> ${data.applicantName}
            </div>
            <div class="info-row">
              <span class="label">Applying For:</span> ${data.applyingForClass}
            </div>
            <div class="info-row">
              <span class="label">Email:</span> ${data.email}
            </div>
            <div class="info-row">
              <span class="label">Phone:</span> ${data.phone}
            </div>
            <div class="info-row">
              <span class="label">Reference Number:</span> ${data.applicationId}
            </div>
            
            <p style="margin-top: 20px;">Please login to the admin portal to review this application.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
New Admission Application Received

Applicant Name: ${data.applicantName}
Applying For: ${data.applyingForClass}
Email: ${data.email}
Phone: ${data.phone}
Reference Number: ${data.applicationId}

Please login to the admin portal to review this application.
    `;

    return this.sendEmail({
      to: adminEmail,
      subject,
      html,
      text,
    });
  }
}

export default new EmailService();
