# IngressoSeguro - Setup e Uso

Marketplace de revenda de ingressos com transferência oficial via Ingresse, sistema de escrow e proteção para compradores e vendedores.

## Funcionalidades Implementadas

### ✅ Core do Sistema
- **Autenticação completa** com Supabase Auth (registro e login)
- **Sistema de KYC** com CPF, telefone e dados pessoais
- **Marketplace** com listagem de ingressos verificados
- **Escrow simulado** para proteção de pagamentos
- **Prazos automatizados** (1h vendedor, 2h comprador)
- **Sistema de disputas** para resolver problemas

### ✅ Páginas Implementadas
1. **Home** - Listagem de anúncios verificados com filtros
2. **Detalhes do Anúncio** - Informações completas + compra
3. **Login/Registro** - Autenticação com KYC
4. **Painel do Vendedor** - Criar anúncios, gerenciar pedidos
5. **Painel do Comprador** - Acompanhar compras, abrir disputas
6. **Painel Admin** - Aprovar/rejeitar anúncios

### ✅ Funcionalidades Especiais
- **Contadores regressivos** para prazos
- **Timeline visual** de status do pedido
- **Selos de confiança** (transferência oficial, verificado)
- **Auto-confirmação** após prazos expirarem
- **Cancelamento automático** se vendedor não transferir
- **Sistema de notificações** (estrutura pronta para WhatsApp)

## Como Usar

### 1. Criar Usuário Admin (para testes)

Execute este SQL no Supabase:

```sql
-- Primeiro, crie um usuário no Supabase Auth Dashboard
-- Depois execute:
INSERT INTO users (id, full_name, cpf, phone, birth_date, role, kyc_status)
VALUES
  ('SEU_USER_ID_DO_SUPABASE_AUTH', 'Admin User', '000.000.000-00', '(11) 99999-9999', '1990-01-01', 'admin', 'basic_ok');
```

### 2. Fluxo Completo de Teste

#### A) Como Vendedor:
1. Faça login/registro
2. Vá para "Vender" no menu
3. Clique em "Novo Anúncio"
4. Preencha os dados do ingresso
5. Aguarde aprovação do admin

#### B) Como Admin:
1. Faça login com usuário admin
2. Vá para "Admin" no menu
3. Aprove os anúncios pendentes

#### C) Como Comprador:
1. Faça login/registro
2. Navegue pela home e escolha um ingresso
3. Preencha o e-mail Ingresse
4. Clique em "Comprar" (pagamento simulado)
5. Acompanhe o status em "Minhas Compras"

#### D) Como Vendedor (transferência):
1. Vá para "Vender" > "Pedidos Recebidos"
2. Veja o contador de 1 hora
3. Clique em "Marcar como Transferido"

#### E) Como Comprador (confirmação):
1. Após vendedor marcar transferido
2. Verifique sua conta Ingresse
3. Se não recebeu: clique em "Não recebi meu ingresso"
4. Se tudo ok: aguarde 2h para auto-confirmação

### 3. Endpoint de Automação (Cron)

Para processar prazos automaticamente:

```
GET /api/cron/check-orders
```

Este endpoint deve ser chamado a cada minuto por um serviço de cron (ex: Vercel Cron, cron-job.org).

## Estrutura do Banco de Dados

Todas as tabelas foram criadas no Supabase:
- `users` - Usuários com KYC
- `platforms` - Plataformas (Ingresse já inserida)
- `events` - Catálogo de eventos
- `listings` - Anúncios de ingressos
- `listing_proofs` - Comprovantes (estrutura pronta)
- `orders` - Pedidos com escrow
- `disputes` - Sistema de contestação
- `notifications` - Fila de notificações WhatsApp

## Dados de Exemplo

Já foram inseridos:
- Plataforma Ingresse
- 3 eventos de exemplo (Rock in Rio, Lollapalooza, The Town)

Para criar anúncios de teste, use o painel do vendedor.

## Próximos Passos (Pós-MVP)

1. **Integração MercadoPago**: Substituir pagamento simulado por checkout real
2. **WhatsApp API**: Conectar fila de notificações com API oficial
3. **Upload de Comprovantes**: Implementar upload para Supabase Storage
4. **OCR de Comprovantes**: Extrair dados automaticamente dos prints
5. **Validação 7 dias**: Verificar data de compra nos comprovantes

## Design System

### Cores
- Background: `#0B0F14` (dark)
- Cards: `#121821`
- Primary: `#5B8CFF` (blue)
- Success: `#22C55E` (green)
- Warning: `#F59E0B` (orange)
- Error: `#EF4444` (red)

### Componentes Reutilizáveis
- `StatusBadge` - Badges de status coloridos
- `CountdownTimer` - Contador regressivo
- `TrustSeals` - Selos de confiança
- `OrderTimeline` - Timeline de status
- `ListingCard` - Card de anúncio

## Segurança

✅ Row Level Security (RLS) ativado em todas as tabelas
✅ Usuários só veem seus próprios dados
✅ Admin tem acesso especial
✅ Validações de role em todas as operações

## Observações Importantes

- O sistema está pronto para produção no nível MVP
- Pagamentos são simulados (botão marca como pago)
- WhatsApp está estruturado mas não envia mensagens reais
- OCR não está implementado (campos manuais no admin)
- Fotos de comprovantes podem ser adicionadas via Supabase Storage
