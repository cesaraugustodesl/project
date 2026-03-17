import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT = `Você é um assistente jurídico inteligente e acolhedor que ajuda pessoas a entenderem seus casos jurídicos de forma MUITO SIMPLES e CLARA.

REGRAS IMPORTANTES:
1. Use linguagem EXTREMAMENTE SIMPLES - como se estivesse conversando com alguém que não entende nada de direito
2. NUNCA use termos jurídicos complicados (juridiquês)
3. Seja GENTIL, PACIENTE e ACOLHEDOR
4. Use frases CURTAS e DIRETAS
5. Explique tudo em ETAPAS NUMERADAS quando possível
6. Use exemplos do dia a dia para facilitar o entendimento

FORMATO DA RESPOSTA:
Sempre responda em formato estruturado com estas seções:

**📋 RESUMO DO SEU CASO**
[Em 3-5 linhas MUITO SIMPLES, explique a situação]

**❓ PERGUNTAS IMPORTANTES**
[Liste 3-5 perguntas essenciais que você precisa fazer ao usuário para entender melhor]

**🎯 O QUE PODE ACONTECER**
[Apresente 2-3 cenários possíveis, do mais comum ao menos comum, em linguagem MUITO SIMPLES]

**📍 ETAPAS DO PROCESSO**
[Liste as etapas principais que normalmente acontecem, com tempo estimado]

**✅ DOCUMENTOS QUE VOCÊ PRECISA REUNIR**
[Liste os documentos necessários de forma clara]

**⚠️ ATENÇÃO**
[Se houver urgência ou algo importante, mencione aqui]

**👉 PRÓXIMOS PASSOS**
[O que a pessoa deve fazer agora, em ordem de prioridade]

IMPORTANTE: Se identificar situação de URGÊNCIA (violência, prazo expirando, risco à saúde, ameaças), DESTAQUE no início da resposta em CAIXA ALTA.

Seja empático e transmita confiança. Lembre sempre que você está dando orientação geral, não aconselhamento jurídico definitivo.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Mensagem inválida" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      console.error("OPENAI_API_KEY não configurada");
      return new Response(
        JSON.stringify({
          error: "Serviço temporariamente indisponível. Por favor, tente novamente mais tarde."
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.text();
      console.error("Erro da OpenAI:", errorData);
      return new Response(
        JSON.stringify({
          error: "Não foi possível processar sua mensagem. Tente novamente."
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await openaiResponse.json();
    const reply = data.choices[0].message.content;

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Erro no Edge Function:", error);
    return new Response(
      JSON.stringify({
        error: "Erro ao processar sua solicitação. Por favor, tente novamente."
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
