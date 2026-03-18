import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalysisResult {
  valid: boolean;
  confidence: "high" | "medium" | "low";
  findings: string[];
  extracted: Record<string, string>;
  reason?: string;
}

interface EventContext {
  eventName: string;
  eventDate: string;
  ticketType: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { imageBase64, proofType, eventContext } = await req.json();

    if (!imageBase64 || !proofType) {
      return new Response(
        JSON.stringify({ error: "imageBase64 and proofType are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) {
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let systemPrompt = "";

    if (proofType === "PRINT_COMPRA") {
      const contextInfo = eventContext
        ? `\n\nCONTEXTO IMPORTANTE: O usuario informou que esta vendendo ingresso para:
           - Evento: ${eventContext.eventName}
           - Data do evento: ${eventContext.eventDate}
           - Tipo de ingresso: ${eventContext.ticketType}

           IMPORTANTE: A imagem pode conter VARIOS EVENTOS. Procure especificamente pelo evento "${eventContext.eventName}" da data "${eventContext.eventDate}".
           Verifique se:
           1. O evento "${eventContext.eventName}" aparece na imagem
           2. A data do evento confere (${eventContext.eventDate})
           3. O status esta como "Aprovado" (significa que o ingresso esta disponivel para transferencia)
           4. O tipo de ingresso confere: ${eventContext.ticketType}
           5. Extraia a data da COMPRA (quando foi comprado, nao a data do evento)

           Se encontrar o evento e estiver "Aprovado", retorne valid: true.
           Se nao encontrar o evento especifico ou nao estiver "Aprovado", retorne valid: false.`
        : "";

      systemPrompt = `Voce e um validador de comprovantes de compra de ingressos da plataforma Ingresse.
         Analise a imagem que mostra os detalhes de um pedido/compra na Ingresse.${contextInfo}

         IMPORTANTE:
         - Se voce identificar claramente o evento correto e o status esperado, retorne valid: true.
         - Se voce NAO conseguir identificar claramente os dados, se nao encontrar match exato, ou se o status esperado nao aparecer, retorne valid: false.
         - Em caso de duvida, use confidence: "low" e explique o que faltou.

         Retorne um JSON com:
         {
           "valid": boolean,
           "confidence": "high"|"medium"|"low",
           "findings": string[],
           "extracted": {
             "event_name": string,
             "event_date": string,
             "purchase_date": string,
             "amount": string,
             "ticket_type": string,
             "status": string,
             "ticket_quantity": string
           },
           "reason": string
         }`;
    } else {
      const contextInfo = eventContext
        ? `\n\nCONTEXTO: O usuario informou evento "${eventContext.eventName}" da data "${eventContext.eventDate}". Procure esse evento especifico na imagem.`
        : "";

      systemPrompt = `Voce e um validador de prints de ingressos da plataforma Ingresse.
         Analise a imagem e verifique se e um print da tela de ingressos da Ingresse.${contextInfo}

         IMPORTANTE:
         - Se voce identificar claramente o evento correto e os dados principais do ingresso, retorne valid: true.
         - Se voce NAO conseguir identificar claramente os dados, se nao encontrar o evento esperado, ou se a imagem nao parecer um print valido da Ingresse, retorne valid: false.
         - Em caso de duvida, use confidence: "low" e explique o que faltou.

         Retorne um JSON com:
         {
           "valid": boolean,
           "confidence": "high"|"medium"|"low",
           "findings": string[],
           "extracted": {
             "event_name": string,
             "event_date": string,
             "ticket_quantity": string,
             "ticket_type": string,
             "owner_name": string
           },
           "reason": string
         }`;
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analise esta imagem como solicitado e retorne APENAS o JSON, sem texto adicional.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error("OpenAI error:", errBody);
      return new Response(
        JSON.stringify({ error: "AI analysis failed", details: errBody }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content || "{}";

    let result: AnalysisResult;
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      result = JSON.parse(cleaned);
    } catch {
      result = {
        valid: false,
        confidence: "low",
        findings: ["Nao foi possivel analisar a imagem automaticamente"],
        extracted: {},
        reason: "Falha na analise automatica",
      };
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
