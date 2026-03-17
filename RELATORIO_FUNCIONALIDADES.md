# Relatório Completo - IngressoSeguro

## Visão Geral

Marketplace de revenda de ingressos com transferência oficial via Ingresse, sistema de escrow simulado e proteção automática para compradores e vendedores com prazos cronometrados.

---

## 1. Funcionalidades Implementadas

### 1.1 Sistema de Autenticação
- **Login com e-mail e senha** via Supabase Auth
- **Registro de novos usuários** com validação de e-mail
- **Sistema KYC (Know Your Customer)**:
  - CPF obrigatório
  - Nome completo
  - Telefone
  - Data de nascimento
  - Status de verificação (pending, basic_ok, blocked)
- **Roles de usuário**: buyer, seller, admin
- **Proteção de rotas** por autenticação

### 1.2 Marketplace de Anúncios

#### Para Visitantes (Home)
- **Visualização de anúncios verificados** em grid responsivo
- **Layout otimizado para mobile** (2 colunas no celular)
- **Cards compactos** com informações essenciais:
  - Título do evento
  - Data e cidade
  - Tipo de acesso (Passaporte/Dia Único)
  - Tipo de ingresso (Inteira/Meia)
  - Preço por ingresso
  - Quantidade disponível
- **Filtros automáticos**: apenas anúncios com status "verified_published" e quantidade > 0

#### Para Vendedores
- **Criar novo anúncio** com dados do evento:
  - Plataforma (Ingresse)
  - Título do evento
  - Data e horário
  - Cidade
  - Tipo de acesso
  - Tipo de ingresso
  - Quantidade de ingressos
  - Preço por ingresso
- **Status do anúncio**:
  - draft (rascunho)
  - awaiting_proof_1 (aguardando comprovante 1)
  - awaiting_proof_2 (aguardando comprovante 2)
  - under_review (em análise)
  - rejected (rejeitado)
  - verified_published (verificado e publicado)
  - sold_out (esgotado)
  - paused (pausado)
- **Exclusão de anúncios** próprios (agora funcional com política RLS)
- **Dashboard do vendedor** com listagem de anúncios e pedidos

#### Para Admin
- **Painel administrativo** para gerenciar anúncios
- **Aprovar ou rejeitar** anúncios pendentes
- **Adicionar motivo de rejeição**
- **Atualizar qualquer listing** (admin_id hardcoded)

### 1.3 Sistema de Compra e Escrow

#### Fluxo de Compra Tradicional
1. **Comprador seleciona anúncio** e clica em "Comprar"
2. **Preenche e-mail da Ingresse** (para transferência)
3. **Confirma compra** (pagamento simulado)
4. **Ordem é criada** com status "awaiting_transfer"
5. **Escrow retém pagamento** (status: holding)

#### Fluxo de Buy Order (Pedido de Compra)
1. **Comprador cria Buy Order** especificando:
   - Nome do evento
   - Data do evento
   - Cidade
   - Tipo de acesso
   - Tipo de ingresso
   - Quantidade desejada
   - Preço máximo por ingresso
2. **Vendedores podem aceitar** o pedido
3. **Sistema cria matches** quando vendedor aceita
4. **Comprador visualiza ofertas** recebidas
5. **Comprador aceita oferta** e prossegue para pagamento
6. **Match expira em 30 minutos** se não aceito

**Tempo: Match expira em 30 minutos**

### 1.4 Sistema de Prazos Automatizados

#### Prazo do Vendedor (1 hora)
- **Início**: Assim que a compra é confirmada
- **Duração**: 1 hora (3600 segundos)
- **Ação do vendedor**: Transferir ingresso via Ingresse e clicar em "Marcar como Transferido"
- **Se expirar**: Pedido é cancelado automaticamente e pagamento é devolvido ao comprador
- **Status final se expirar**:
  - order.status = "cancelled"
  - order.escrow_status = "cancelled"
  - order.payment_status = "refunded"

#### Prazo do Comprador (2 horas)
- **Início**: Quando vendedor marca como transferido
- **Duração**: 2 horas (7200 segundos)
- **Ação do comprador**: Verificar e-mail Ingresse e contestar se não recebeu
- **Se expirar**: Pedido é auto-confirmado e pagamento é liberado para o vendedor
- **Status final se expirar**:
  - order.status = "auto_confirmed"
  - order.escrow_status = "released_to_seller"

#### Verificação Automática
- **Endpoint**: `/api/cron/check-orders`
- **Frequência recomendada**: A cada 1 minuto
- **Ações**:
  1. Busca pedidos com prazo de transferência expirado
  2. Busca pedidos com prazo de contestação expirado
  3. Atualiza status automaticamente
  4. Retorna log de ações realizadas

### 1.5 Sistema de Disputas

#### Abertura de Disputa
- **Quando**: Comprador não recebeu ingresso após vendedor marcar como transferido
- **Prazo**: Dentro das 2 horas após transferência marcada
- **Motivos disponíveis**:
  - NOT_RECEIVED (Não recebi)
  - WRONG_TICKET (Ingresso errado)
  - OTHER (Outro motivo)
- **Ação**: Pedido vai para status "dispute_opened"
- **Notas**: Comprador pode adicionar observações

#### Status de Disputa
- open (aberta)
- resolved_buyer_refund (resolvida - reembolso ao comprador)
- resolved_seller_release (resolvida - pagamento ao vendedor)

### 1.6 Componentes Visuais

#### CountdownTimer
- **Função**: Exibir contagem regressiva de prazos
- **Features**:
  - Atualiza em tempo real (cada segundo)
  - Formato: "HH:MM:SS"
  - Cores indicativas (vermelho quando < 10min)
  - Label personalizável

#### OrderTimeline
- **Função**: Linha do tempo visual do status do pedido
- **Estágios**:
  1. Pagamento confirmado
  2. Aguardando transferência (1h)
  3. Transferência marcada
  4. Concluído / Cancelado / Em disputa
- **Visual**: Steps conectados com ícones e cores

#### StatusBadge
- **Função**: Badge colorido de status
- **Tipos**: order, listing, payment
- **Cores por status**:
  - Verde: completed, auto_confirmed, verified_published
  - Amarelo: awaiting_transfer, transfer_marked, under_review
  - Vermelho: cancelled, rejected
  - Azul: dispute_opened, paid

#### ListingCard
- **Design**: Card compacto e responsivo
- **Tamanho**:
  - Mobile: Grid 2 colunas, padding 3, gap 2.5px
  - Desktop: Grid 3 colunas, padding 3, gap 4px
- **Informações**:
  - Título (line-clamp-2)
  - Badge de tipo
  - Data e cidade
  - Preço e quantidade
  - Tipo de ingresso

### 1.7 Notificações (Estrutura Pronta)

#### Tabela de Notificações
- **Campos**:
  - user_id
  - order_id / listing_id
  - channel (whatsapp padrão)
  - template_key
  - payload_json
  - status (queued, sent, failed)
- **Uso futuro**: Integração com WhatsApp Business API

---

## 2. Cronologia de Prazos Detalhada

### Cenário 1: Fluxo Bem-Sucedido

| Tempo | Evento | Status da Order | Escrow Status | Prazo Ativo |
|-------|--------|----------------|---------------|-------------|
| T+0s | Comprador confirma compra | awaiting_transfer | holding | Vendedor: 1h |
| T+1800s (30min) | Vendedor marca transferido | transfer_marked | holding | Comprador: 2h |
| T+9000s (2h30) | Prazo comprador expira | auto_confirmed | released_to_seller | - |

**Tempo total: 2h30min (se vendedor transferir em 30min)**

### Cenário 2: Vendedor Não Transfere

| Tempo | Evento | Status da Order | Escrow Status | Prazo Ativo |
|-------|--------|----------------|---------------|-------------|
| T+0s | Comprador confirma compra | awaiting_transfer | holding | Vendedor: 1h |
| T+3600s (1h) | Prazo vendedor expira | cancelled | cancelled | - |
| T+3600s (1h) | Sistema reembolsa comprador | cancelled | cancelled | - |

**Tempo total: 1h (cancelado)**

### Cenário 3: Comprador Abre Disputa

| Tempo | Evento | Status da Order | Escrow Status | Prazo Ativo |
|-------|--------|----------------|---------------|-------------|
| T+0s | Comprador confirma compra | awaiting_transfer | holding | Vendedor: 1h |
| T+1800s (30min) | Vendedor marca transferido | transfer_marked | holding | Comprador: 2h |
| T+3600s (1h) | Comprador não recebeu e contesta | dispute_opened | in_dispute | - |
| T+∞ | Admin analisa e resolve | completed/cancelled | resolved_* | - |

**Tempo total: Indeterminado (aguardando admin)**

### Cenário 4: Buy Order Match

| Tempo | Evento | Status | Observação |
|-------|--------|--------|------------|
| T+0s | Comprador cria Buy Order | open | Aguardando ofertas |
| T+600s (10min) | Vendedor aceita pedido | - | Match criado |
| T+600s | Match criado | pending_payment | Expira em 30min |
| T+900s (15min) | Comprador aceita match | order_created | Vira pedido normal |
| T+900s | Order criada | awaiting_transfer | Segue fluxo normal |

**Tempo de expiração do match: 30 minutos**
**Após aceitar: Segue cronologia de Cenário 1**

---

## 3. Tabelas do Banco de Dados

### 3.1 users
- **Função**: Armazenar dados de usuários com KYC
- **Campos principais**: id (uuid), role, full_name, cpf, phone, birth_date, kyc_status
- **RLS**: Usuários veem apenas seus dados / Admin vê todos

### 3.2 platforms
- **Função**: Plataformas de ingressos (Ingresse)
- **Campos**: id, name, active
- **Dados**: 1 registro (Ingresse)

### 3.3 events
- **Função**: Catálogo de eventos
- **Campos**: id, platform_id, title, city, event_start_datetime, is_transferable_required
- **Dados iniciais**: 3 eventos (Rock in Rio, Lollapalooza, The Town)

### 3.4 listings
- **Função**: Anúncios de ingressos
- **Campos principais**:
  - seller_id, platform_id, event_id
  - event_title, event_date_time, city
  - access_type, ticket_type
  - quantity_total, quantity_available
  - price_per_ticket, currency
  - status, rejection_reason
- **RLS**:
  - Público vê apenas verified_published com qty > 0
  - Vendedores veem próprios anúncios
  - Admin vê todos
  - **Vendedores podem excluir** próprios anúncios

### 3.5 listing_proofs
- **Função**: Comprovantes de posse dos ingressos
- **Tipos**: PRINT_COMPRA, PRINT_INGRESSOS, PRINT_TRANSFERENCIA
- **Campos**: listing_id, proof_type, file_url, extracted_json, validation_status, notes

### 3.6 orders
- **Função**: Pedidos de compra com escrow
- **Campos principais**:
  - listing_id, seller_id, buyer_id, platform_id
  - quantity, total_amount
  - payment_status (pending, paid, failed, refunded)
  - escrow_status (holding, released_to_seller, cancelled, in_dispute)
  - status (awaiting_transfer, transfer_marked, dispute_opened, auto_confirmed, completed, cancelled)
  - buyer_ingresse_email
  - seller_transfer_deadline_at (T+1h)
  - buyer_dispute_deadline_at (T+2h após transferência)
- **RLS**: Vendedores e compradores veem apenas seus pedidos

### 3.7 disputes
- **Função**: Contestações abertas por compradores
- **Campos**: order_id, opened_by, reason, status, notes
- **Motivos**: NOT_RECEIVED, WRONG_TICKET, OTHER

### 3.8 notifications
- **Função**: Fila de notificações (WhatsApp futuro)
- **Campos**: user_id, order_id, listing_id, channel, template_key, payload_json, status

### 3.9 buy_orders
- **Função**: Pedidos de compra criados por compradores
- **Campos**:
  - buyer_id
  - event_name, city, event_date_time
  - access_type, ticket_type
  - quantity, max_price_per_ticket
  - status (open, matched, cancelled, expired)
  - expires_at, notes

### 3.10 buy_order_matches
- **Função**: Matches entre buy orders e listings
- **Campos**:
  - buy_order_id, listing_id
  - seller_id, buyer_id
  - quantity, price_per_ticket
  - status (pending_payment, order_created, expired, cancelled)
  - expires_at (T+30min)
- **Tempo**: Expira em 30 minutos se não aceito

### 3.11 buy_requests (deprecated)
- **Nota**: Tabela antiga, substituída por buy_orders

---

## 4. Páginas e Rotas

### 4.1 Páginas Públicas
- `/` - Home com listagem de anúncios
- `/listing/[id]` - Detalhes do anúncio + formulário de compra
- `/auth/login` - Login
- `/auth/register` - Registro com KYC

### 4.2 Páginas do Comprador
- `/buyer/dashboard` - Dashboard com compras e buy orders
- `/buyer/orders/[id]` - Detalhes do pedido
- `/buyer/buy-order/create` - Criar novo buy order
- `/buyer/buy-order/[id]/matches` - Ver ofertas recebidas

### 4.3 Páginas do Vendedor
- `/seller/dashboard` - Dashboard com anúncios e pedidos
- `/seller/listings/create` - Criar novo anúncio
- `/seller/orders/[id]` - Detalhes do pedido recebido
- `/seller/buy-order/[id]/accept` - Aceitar buy order

### 4.4 Páginas do Admin
- `/admin` - Painel de aprovação de anúncios

### 4.5 API Routes
- `/api/cron/check-orders` - Verificação automática de prazos (chamar a cada 1 minuto)

---

## 5. Resumo de Tempos do Sistema

| Evento | Duração | Ação Automática |
|--------|---------|-----------------|
| **Vendedor transferir ingresso** | 1 hora | Cancela e reembolsa se expirar |
| **Comprador contestar** | 2 horas | Auto-confirma e libera pagamento se expirar |
| **Match de Buy Order** | 30 minutos | Expira match se comprador não aceitar |
| **Verificação de prazos (cron)** | Sugerido: 1 minuto | Processa cancelamentos e auto-confirmações |

---

## 6. Fluxo Completo Passo a Passo

### 6.1 Vendedor Publica Anúncio
1. Vendedor faz login
2. Vai em "Vender" > "Novo Anúncio"
3. Preenche dados do ingresso
4. Submete (status: draft → under_review)
5. Admin aprova (status: verified_published)
6. Anúncio aparece na home

### 6.2 Comprador Faz Compra
1. Comprador navega na home
2. Clica em anúncio de interesse
3. Preenche e-mail da Ingresse
4. Clica em "Comprar Agora"
5. Pagamento simulado é processado
6. Order criada com prazo de 1h para vendedor

### 6.3 Vendedor Transfere
1. Vendedor vê pedido em "Pedidos Recebidos"
2. Vê contador de 1h
3. Copia e-mail do comprador
4. Acessa Ingresse e transfere
5. Clica em "Marcar como Transferido"
6. Prazo de 2h inicia para comprador

### 6.4 Conclusão Automática
1. Comprador recebe ingresso no e-mail Ingresse
2. Verifica que está correto
3. Não faz nada
4. Após 2h, sistema auto-confirma
5. Pagamento liberado para vendedor

### 6.5 Comprador Cria Buy Order
1. Comprador faz login
2. Vai em "Comprar" > "Criar Pedido"
3. Preenche evento desejado e preço máximo
4. Buy Order fica aberto

### 6.6 Vendedor Aceita Buy Order
1. Vendedor vê buy orders disponíveis
2. Clica em "Aceitar Pedido"
3. Sistema cria match com prazo de 30min
4. Notificação enviada ao comprador

### 6.7 Comprador Aceita Match
1. Comprador acessa "Ofertas Recebidas"
2. Vê match criado pelo vendedor
3. Clica em "Aceitar e Prosseguir para Pagamento"
4. Order normal é criada
5. Segue fluxo normal (6.2 em diante)

---

## 7. Segurança e RLS

### Políticas Implementadas

#### Tabela: listings
- ✅ SELECT: Público vê apenas verified_published com qty > 0
- ✅ SELECT: Vendedores veem próprios anúncios
- ✅ INSERT: Vendedores podem criar
- ✅ UPDATE: Vendedores podem atualizar próprios
- ✅ UPDATE: Admin pode atualizar qualquer
- ✅ **DELETE: Vendedores podem excluir próprios** (NOVA)

#### Tabela: orders
- ✅ SELECT: Vendedores e compradores veem apenas seus pedidos
- ✅ INSERT: Compradores autenticados podem criar
- ✅ UPDATE: Vendedores e compradores podem atualizar próprios

#### Tabela: buy_orders
- ✅ SELECT: Compradores veem próprios pedidos
- ✅ INSERT: Compradores podem criar
- ✅ UPDATE: Compradores podem atualizar próprios

#### Tabela: buy_order_matches
- ✅ SELECT: Vendedores e compradores veem seus matches
- ✅ INSERT: Vendedores podem criar matches
- ✅ UPDATE: Compradores e vendedores podem atualizar

---

## 8. Próximas Implementações (Pós-MVP)

### 8.1 Pagamento Real
- Integração MercadoPago
- Checkout transparente
- Webhooks de confirmação
- Estorno automático

### 8.2 Upload de Comprovantes
- Supabase Storage
- Compressão de imagens
- Validação de formato

### 8.3 OCR de Comprovantes
- Extração automática de dados
- Validação de datas (7 dias)
- Conferência de quantidade e evento

### 8.4 WhatsApp Notifications
- API oficial do WhatsApp Business
- Templates aprovados
- Envio automático em eventos:
  - Anúncio aprovado/rejeitado
  - Compra confirmada
  - Prazo próximo de expirar (15min antes)
  - Transferência marcada
  - Auto-confirmação realizada
  - Disputa aberta

### 8.5 Melhorias de UX
- Filtros e busca na home
- Ordenação por preço/data
- Favoritos
- Histórico de transações
- Dashboard com gráficos

---

## 9. Tecnologias Utilizadas

- **Framework**: Next.js 13 (App Router)
- **Linguagem**: TypeScript
- **Banco de Dados**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth
- **UI Components**: shadcn/ui + Radix UI
- **Estilização**: Tailwind CSS
- **Ícones**: Lucide React
- **Deploy**: Netlify (configurado)
- **Cron Jobs**: Sugerido usar Vercel Cron ou cron-job.org

---

## 10. Configuração e Deploy

### Variáveis de Ambiente Necessárias
```
NEXT_PUBLIC_SUPABASE_URL=sua_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave
```

### Comando de Build
```bash
npm run build
```

### Cron Job Setup
Configurar chamada para:
```
GET https://seu-dominio.com/api/cron/check-orders
```
Frequência: A cada 1 minuto

---

## 11. Dados de Teste

### Plataforma
- Nome: Ingresse
- Status: Ativa

### Eventos Cadastrados
1. Rock in Rio 2024 - Rio de Janeiro
2. Lollapalooza Brasil 2024 - São Paulo
3. The Town 2024 - São Paulo

### Criar Usuário Admin
```sql
INSERT INTO users (id, full_name, cpf, phone, birth_date, role, kyc_status)
VALUES
  ('seu-uuid-do-supabase-auth', 'Admin User', '000.000.000-00', '(11) 99999-9999', '1990-01-01', 'admin', 'basic_ok');
```

---

## 12. Métricas de Performance

### Tempo de Resposta Esperado
- Home (listagens): < 500ms
- Detalhes do anúncio: < 300ms
- Dashboard: < 400ms
- Cron job: < 2s (processando até 100 orders)

### Capacidade
- Suporta milhares de listings simultâneos
- RLS garante isolamento de dados
- Índices otimizados para queries frequentes

---

**Última atualização**: 23 de fevereiro de 2026
**Versão**: 1.0 MVP Completo
