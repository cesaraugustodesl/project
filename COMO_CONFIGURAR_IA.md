# Como Configurar a IA para Validação de Prints

## Problema Identificado

Quando você tenta validar prints da Ingresse, a Edge Function `analyze-proof-image` precisa de uma **API Key do OpenAI** para funcionar.

## Como Funciona Agora:

Quando você está vendendo um ingresso e faz upload do print da compra:

1. **Na Etapa 1**, você informa:
   - Nome do evento (ex: "THE GRID PRESENTS 44")
   - Data do evento (ex: 14/03/2026)
   - Tipo de ingresso (ex: "Meia Social")

2. **Na Etapa 2**, você faz upload do print dos seus pedidos (pode ter vários eventos)

3. **A IA automaticamente**:
   - Procura especificamente pelo evento que você informou
   - Verifica se está "Aprovado" (disponível para transferência)
   - Extrai: data da compra, valor, quantidade, tipo de ingresso
   - Valida se as informações conferem

**Exemplo:** Se você informou "THE GRID PRESENTS 44" do dia 14/03/2026, a IA vai:
- ✅ Procurar esse evento específico no print (mesmo que tenha outros eventos)
- ✅ Verificar se o status é "Aprovado"
- ✅ Conferir se a data do evento é 14/03/2026
- ✅ Verificar se o tipo de ingresso confere
- ✅ Extrair a data da compra (16/12/2025 no exemplo)

---

## Passos para Configurar

### 1. Obter API Key da OpenAI

1. Acesse: https://platform.openai.com/
2. Faça login ou crie uma conta
3. Vá em **API Keys** (menu lateral)
4. Clique em **+ Create new secret key**
5. Dê um nome (ex: "IngressoSeguro")
6. **COPIE A KEY** (ela só aparece uma vez!)
   - Formato: `sk-proj-...` ou `sk-...`

### 2. Adicionar a Key no Supabase

#### Opção A: Via Dashboard (Recomendado)

1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **Project Settings** (ícone de engrenagem)
4. Clique em **Edge Functions**
5. Na seção **Environment Variables**, clique em **Add Variable**
6. Preencha:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Cole a key que você copiou (ex: `sk-proj-xxxxx`)
7. Clique em **Add**

#### Opção B: Via CLI do Supabase (se você usa)

```bash
supabase secrets set OPENAI_API_KEY=sk-proj-xxxxx
```

### 3. Testar a Validação

1. Acesse o site e faça login
2. Clique em **"Vender"** no menu superior
3. Preencha os dados do evento na **Etapa 1**
4. Na **Etapa 2**, faça upload do print da compra
5. A IA analisará automaticamente e mostrará o resultado

### 4. Resultado Esperado

A IA deve retornar algo como:

```json
{
  "valid": true,
  "confidence": "high",
  "findings": [
    "Print legítimo da Ingresse detectado",
    "Ingresso disponível para transferência",
    "Data do evento válida"
  ],
  "extracted": {
    "event_name": "THE GRID PRESENTS 44",
    "event_date": "14/03/2026",
    "ticket_quantity": "1",
    "ticket_type": "Inteira",
    "amount": "R$332,75",
    "status": "Aprovado"
  }
}
```

---

## Tipos de Print Suportados

### 1. Print da Compra (PRINT_COMPRA) - Etapa 2
**O que a IA verifica:**
- ✅ Se é um print dos pedidos da Ingresse ("Minhas Compras" > "Detalhes do pedido")
- ✅ Procura o evento específico que você informou na Etapa 1
- ✅ Verifica se o status está "Aprovado"
- ✅ Confere se a data do evento está correta
- ✅ Valida o tipo de ingresso
- ✅ Extrai: data da compra, valor, quantidade

**IMPORTANTE:** O print pode conter vários eventos. A IA vai procurar apenas o evento que você informou.

### 2. Print dos Ingressos (PRINT_INGRESSOS) - Etapa 3
**O que a IA verifica:**
- ✅ Se é um print da tela de ingressos da Ingresse
- ✅ Nome do evento
- ✅ Quantidade e tipo de ingressos
- ✅ Se o ingresso está no nome do vendedor

**Quando usar:** Para comprovar a posse dos ingressos

---

## Custos da OpenAI

### Modelo Usado: `gpt-4o-mini`
- **Preço**: ~$0.15 por 1M de tokens de entrada
- **Custo por análise**: ~$0.001 a $0.002 (muito barato!)
- **100 análises**: ~$0.10 a $0.20

### Adicionar Créditos:
1. Acesse: https://platform.openai.com/settings/organization/billing/overview
2. Clique em **Add payment method**
3. Adicione cartão de crédito
4. Recarregue (mínimo $5)

---

## Troubleshooting

### Erro: "OPENAI_API_KEY not configured"
**Solução:** Você não adicionou a API Key no Supabase. Volte ao **Passo 2**.

### Erro: "AI analysis failed"
**Possíveis causas:**
- API Key inválida ou expirada
- Sem créditos na conta OpenAI
- Limite de rate excedido

**Solução:** Verifique no dashboard da OpenAI se:
- A key está ativa
- Há créditos disponíveis
- Você não excedeu o rate limit (muito improvável com gpt-4o-mini)

### Erro: "Não foi possível analisar a imagem automaticamente"
**Possíveis causas:**
- Imagem muito grande (> 20MB)
- Formato não suportado
- Imagem muito escura/ilegível

**Solução:**
- Tire um print mais claro
- Reduza o tamanho da imagem
- Use formatos JPG ou PNG

### A IA retorna "valid: false"
**Possíveis causas:**
- Print não é da Ingresse
- Print muito cortado ou ilegível
- Informações importantes faltando

**Solução:**
- Certifique-se de capturar a tela completa
- Verifique se o logo da Ingresse está visível
- Inclua todas as informações do ingresso

---

## Integração no Fluxo de Vendas

### Fluxo Atual (Sem IA)
1. Vendedor cria anúncio
2. Admin aprova manualmente
3. Anúncio publicado

### Fluxo Futuro (Com IA)
1. Vendedor cria anúncio
2. **Vendedor faz upload do print**
3. **IA analisa automaticamente**
4. **Se valid: true + confidence: high → Auto-aprova**
5. **Se não → Envia para revisão manual do admin**

---

## Próximos Passos

### 1. Integrar upload no formulário de criação de anúncio
- Adicionar campo de upload de imagem
- Chamar a edge function ao fazer upload
- Armazenar resultado no banco (tabela `listing_proofs`)

### 2. Auto-aprovação baseada na IA
- Se confidence = "high" e valid = true → status: verified_published
- Se confidence = "medium" → status: under_review
- Se confidence = "low" ou valid = false → status: rejected

### 3. Dashboard de revisão manual
- Admin vê prints com confidence "medium"
- Admin pode aprovar/rejeitar manualmente
- Histórico de decisões da IA

---

## Segurança

- ✅ A API Key fica no servidor (Supabase Edge Function)
- ✅ Não é exposta no frontend
- ✅ Só usuários autenticados podem chamar a função
- ✅ Rate limiting automático do Supabase

---

**Documentação atualizada em:** 23 de fevereiro de 2026
