import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import nodemailer from "npm:nodemailer";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // SMTP configuration from environment variables
    const smtpHost = Deno.env.get("SMTP_HOST");
    const smtpPort = parseInt(Deno.env.get("SMTP_PORT") ?? "587");
    const smtpUser = Deno.env.get("SMTP_USER");
    const smtpPass = Deno.env.get("SMTP_PASS");
    const fromEmail = Deno.env.get("WELCOME_FROM_EMAIL");
    const companyName = Deno.env.get("COMPANY_NAME") ?? "Waresense";
    const companyLogoUrl = Deno.env.get("COMPANY_LOGO_URL") ?? "https://waresense.vercel.app/icons/web-app-manifest-192x192.png";
    const appLoginUrl = Deno.env.get("APP_LOGIN_URL") ?? "https://waresense.vercel.app/login";

    // Validate required SMTP configuration
    if (!smtpHost || !smtpUser || !smtpPass || !fromEmail) {
      return new Response(JSON.stringify({ error: "Missing email SMTP configuration secrets." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { email, fullName, staffId, password, role, loginUrl } = await request.json();
    
    // Use provided loginUrl or fallback to env variable
    const finalLoginUrl = loginUrl || appLoginUrl;
    
    const html = `
      <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: linear-gradient(135deg, #f0f4f8 0%, #e8edf3 100%); padding: 48px 24px;">
        <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.1);">
          
          <!-- Navy Blue Header -->
          <div style="background: linear-gradient(135deg, #1e3a5f 0%, #152c44 100%); padding: 32px; text-align: center;">
            <div style="width: 72px; height: 72px; margin: 0 auto; background: rgba(255,255,255,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255,255,255,0.2);">
              <img src="${companyLogoUrl}" alt="${companyName}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover;" />
            </div>
            <h1 style="margin: 20px 0 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Welcome to ${companyName}</h1>
            <p style="margin: 8px 0 0; color: rgba(255,255,255,0.8); font-size: 14px; font-weight: 500;">Your account has been successfully created</p>
          </div>
          
          <!-- White Content Section -->
          <div style="padding: 36px 32px;">
            <p style="margin: 0 0 8px; color: #1e293b; font-size: 18px; font-weight: 600;">Hello ${fullName},</p>
            <p style="margin: 0 0 24px; color: #475569; line-height: 1.6; font-size: 15px;">
              We're excited to have you on board! Your staff account has been created. Please review your credentials below:
            </p>
            
            <!-- Credentials Card -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
              <div style="margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #e2e8f0;">
                <span style="color: #1e3a5f; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">Account Details</span>
              </div>
              <div style="margin-bottom: 12px; display: flex; align-items: flex-start;">
                <span style="min-width: 85px; color: #64748b; font-size: 13px; font-weight: 500;">Staff ID:</span>
                <span style="color: #0f172a; font-size: 14px; font-weight: 700;">${staffId}</span>
              </div>
              <div style="margin-bottom: 12px; display: flex; align-items: flex-start;">
                <span style="min-width: 85px; color: #64748b; font-size: 13px; font-weight: 500;">Email:</span>
                <span style="color: #0f172a; font-size: 14px; font-weight: 500;">${email}</span>
              </div>
              <div style="margin-bottom: 12px; display: flex; align-items: flex-start;">
                <span style="min-width: 85px; color: #64748b; font-size: 13px; font-weight: 500;">Role:</span>
                <span style="background: #e0f2fe; color: #0369a1; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: capitalize;">${role}</span>
              </div>
              <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; align-items: flex-start;">
                <span style="min-width: 85px; color: #64748b; font-size: 13px; font-weight: 500;">Password:</span>
                <span style="color: #1e3a5f; font-size: 14px; font-weight: 800; font-family: monospace; background: #ffffff; padding: 4px 8px; border-radius: 6px; border: 1px solid #e2e8f0;">${password}</span>
              </div>
            </div>
            
            <!-- Security Note -->
            <div style="background: #f0f9ff; border-left: 4px solid #1e3a5f; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
              <p style="margin: 0; color: #1e3a5f; font-size: 13px; font-weight: 600;">🔐 Security Reminder</p>
              <p style="margin: 4px 0 0; color: #475569; font-size: 12px; line-height: 1.5;">Please change your password after your first login. Never share your credentials with anyone.</p>
            </div>
            
            <!-- Action Button -->
            <div style="text-align: center;">
              <a href="${finalLoginUrl}" style="display: inline-block; background: #1e3a5f; color: #ffffff; padding: 12px 32px; border-radius: 40px; text-decoration: none; font-weight: 700; font-size: 14px; box-shadow: 0 4px 12px rgba(30, 58, 95, 0.2);">Sign In to Your Account →</a>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #f8fafc; padding: 24px 32px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px;">© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            <p style="margin: 8px 0 0; color: #94a3b8; font-size: 11px;">This is an automated message, please do not reply.</p>
          </div>
        </div>
      </div>
    `;

    // Create SMTP transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Send email using SMTP
    const info = await transporter.sendMail({
      from: fromEmail,
      to: email,
      subject: `✨ Welcome to ${companyName}, ${fullName}!`,
      html: html,
    });

    console.log("Email sent successfully:", info.messageId);

    return new Response(JSON.stringify({ success: true, messageId: info.messageId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Email sending error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});