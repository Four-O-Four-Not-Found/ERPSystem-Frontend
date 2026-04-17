import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const fromEmail = Deno.env.get("WELCOME_FROM_EMAIL");
    const companyName = Deno.env.get("COMPANY_NAME") ?? "FLOREMI";
    const companyLogoUrl = Deno.env.get("COMPANY_LOGO_URL") ?? "https://your-domain.com/logo.jpg";

    if (!resendApiKey || !fromEmail) {
      return new Response(JSON.stringify({ error: "Missing email function secrets." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { email, fullName, staffId, password, role } = await request.json();
    const html = `
      <div style="font-family: Arial, sans-serif; background: #f8fafc; padding: 32px;">
        <div style="max-width: 640px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0;">
          <div style="background: linear-gradient(90deg, #166534 0%, #16a34a 50%, #b91c1c 100%); padding: 24px; text-align: center;">
            <img src="${companyLogoUrl}" alt="${companyName}" style="width: 72px; height: 72px; border-radius: 999px; object-fit: cover; border: 3px solid rgba(255,255,255,0.35);" />
            <h1 style="margin: 16px 0 0; color: #ffffff; font-size: 26px;">Welcome to ${companyName}</h1>
          </div>
          <div style="padding: 28px;">
            <p style="margin: 0 0 12px; color: #0f172a; font-size: 16px;">Hello ${fullName},</p>
            <p style="margin: 0 0 20px; color: #475569; line-height: 1.6;">
              Your staff account has been created. Please review your credentials below and use them to sign in.
            </p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px;">
              <p style="margin: 0 0 10px; color: #475569;"><strong>Staff ID:</strong> ${staffId}</p>
              <p style="margin: 0 0 10px; color: #475569;"><strong>Email:</strong> ${email}</p>
              <p style="margin: 0 0 10px; color: #475569;"><strong>Role:</strong> ${role}</p>
              <p style="margin: 0; color: #0f172a;"><strong>Temporary Password:</strong> ${password}</p>
            </div>
            <p style="margin: 20px 0 0; color: #475569; line-height: 1.6;">
              Welcome to the team. Please keep your credentials secure and change your password after your first login.
            </p>
          </div>
        </div>
      </div>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: `${companyName} account credentials`,
        html,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      return new Response(JSON.stringify({ error: errorText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
