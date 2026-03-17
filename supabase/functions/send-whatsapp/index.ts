import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { user_id, template_key, payload, phone_override } = await req.json();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let phone = phone_override as string | undefined;

    if (!phone && user_id) {
      const { data: user } = await supabase
        .from("users")
        .select("phone, whatsapp_notifications_enabled")
        .eq("id", user_id)
        .single();

      if (user?.whatsapp_notifications_enabled === false) {
        return new Response(
          JSON.stringify({ skipped: true, reason: "notifications_disabled" }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      phone = user?.phone || undefined;
    }

    if (!phone) {
      return new Response(
        JSON.stringify({ error: "Phone not found" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const message = payload.message as string;

    const evolutionUrl = Deno.env.get("EVOLUTION_API_URL");
    const evolutionKey = Deno.env.get("EVOLUTION_API_KEY");
    const instance = Deno.env.get("EVOLUTION_INSTANCE_NAME");

    if (!evolutionUrl || !evolutionKey || !instance) {
      await supabase.from("notifications").insert({
        user_id,
        channel: "whatsapp",
        template_key,
        payload_json: payload,
        status: "skipped_not_configured",
      });

      return new Response(
        JSON.stringify({ skipped: true, reason: "not_configured" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "");
    const fullPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;

    const response = await fetch(`${evolutionUrl}/message/sendText/${instance}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: evolutionKey!,
      },
      body: JSON.stringify({
        number: fullPhone,
        text: message,
      }),
    });

    const result = await response.json().catch(() => ({}));

    await supabase.from("notifications").insert({
      user_id,
      channel: "whatsapp",
      template_key,
      payload_json: payload,
      status: response.ok ? "sent" : "failed",
    });

    return new Response(
      JSON.stringify({ success: response.ok, result }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: String(error) }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

