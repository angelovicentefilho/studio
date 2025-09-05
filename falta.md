# Documento de Funcionalidades Pendentes - Backend

Este documento descreve os endpoints da API e os modelos de dados que precisam ser desenvolvidos no backend para suportar as funcionalidades de **Metas (Goals)** e **Orçamentos (Budgets)** existentes no frontend.

A especificação OpenAPI (`openapi.json`) fornecida cobre autenticação, contas e transações, mas não inclui estas duas áreas.

## 1. Gerenciamento de Metas (Goals)

**Objetivo:** Permitir que os usuários criem, visualizem, atualizem e excluam metas financeiras, além de registrarem contribuições para elas.

### 1.1. Modelo de Dados - `Goal`

O backend precisa de uma tabela/modelo `Goal` com a seguinte estrutura:

```sql
CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    target_amount NUMERIC(15, 2) NOT NULL,
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    deadline TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 1.2. Endpoints da API para Metas

**Tag da API:** `goals`

-   **`GET /api/v1/goals/`**
    -   **Sumário:** Listar todas as metas do usuário.
    -   **Descrição:** Retorna uma lista de todas as metas financeiras pertencentes ao usuário autenticado.
    -   **Segurança:** Requer token JWT.
    -   **Resposta de Sucesso (200 OK):** `Array[GoalResponse]`

-   **`POST /api/v1/goals/`**
    -   **Sumário:** Criar uma nova meta.
    -   **Descrição:** Cria uma nova meta financeira para o usuário. O `current_amount` deve ser inicializado como 0.
    -   **Segurança:** Requer token JWT.
    -   **Payload (Corpo):** `CreateGoalRequest`
    -   **Resposta de Sucesso (201 Created):** `GoalResponse`

-   **`PUT /api/v1/goals/{goal_id}`**
    -   **Sumário:** Atualizar uma meta.
    -   **Descrição:** Atualiza os detalhes de uma meta existente (nome, descrição, valor alvo, prazo). Não deve ser usado para adicionar contribuições.
    -   **Segurança:** Requer token JWT.
    -   **Parâmetros de Rota:** `goal_id: UUID`
    -   **Payload (Corpo):** `UpdateGoalRequest`
    -   **Resposta de Sucesso (200 OK):** `GoalResponse`

-   **`DELETE /api/v1/goals/{goal_id}`**
    -   **Sumário:** Excluir uma meta.
    -   **Descrição:** Remove permanentemente uma meta financeira.
    -   **Segurança:** Requer token JWT.
    -   **Parâmetros de Rota:** `goal_id: UUID`
    -   **Resposta de Sucesso (204 No Content):** Sem conteúdo.

-   **`POST /api/v1/goals/{goal_id}/contribute`**
    -   **Sumário:** Adicionar contribuição a uma meta.
    -   **Descrição:** Adiciona um valor ao `current_amount` de uma meta específica.
    -   **Segurança:** Requer token JWT.
    -   **Parâmetros de Rota:** `goal_id: UUID`
    -   **Payload (Corpo):** `{ "amount": "Decimal" }`
    -   **Resposta de Sucesso (200 OK):** `GoalResponse` (com o `current_amount` atualizado).

### 1.3. Schemas (Pydantic/JSON) para Metas

-   **`GoalResponse`**:
    -   `id: uuid`
    -   `name: string`
    -   `description: string | null`
    -   `target_amount: string (Decimal)`
    -   `current_amount: string (Decimal)`
    -   `deadline: string (date-time)`
    -   `created_at: string (date-time)`
-   **`CreateGoalRequest`**:
    -   `name: string`
    -   `description: string | null`
    -   `target_amount: string (Decimal)`
    -   `deadline: string (date-time)`
-   **`UpdateGoalRequest`**:
    -   `name: string | null`
    -   `description: string | null`
    -   `target_amount: string (Decimal) | null`
    -   `deadline: string (date-time) | null`

---

## 2. Gerenciamento de Orçamentos (Budgets)

**Objetivo:** Permitir que usuários definam orçamentos mensais por categoria e acompanhem seus gastos em relação a esses orçamentos.

### 2.1. Modelo de Dados - `Budget`

```sql
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    amount NUMERIC(15, 2) NOT NULL,
    month DATE NOT NULL, -- Armazenar como o primeiro dia do mês, ex: '2024-08-01'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Garante que um usuário só pode ter um orçamento por categoria por mês
    UNIQUE(user_id, category_id, month)
);
```

### 2.2. Endpoints da API para Orçamentos

**Tag da API:** `budgets`

-   **`GET /api/v1/budgets/`**
    -   **Sumário:** Listar orçamentos de um mês.
    -   **Descrição:** Retorna todos os orçamentos definidos pelo usuário para um mês específico.
    -   **Segurança:** Requer token JWT.
    -   **Parâmetros de Query:** `month: string` (formato "YYYY-MM").
    -   **Resposta de Sucesso (200 OK):** `Array[BudgetResponse]`

-   **`POST /api/v1/budgets/`**
    -   **Sumário:** Criar ou atualizar um orçamento.
    -   **Descrição:** Cria um novo orçamento para uma categoria em um determinado mês. Se já existir um orçamento para a mesma categoria e mês, ele deve ser atualizado (lógica "upsert").
    -   **Segurança:** Requer token JWT.
    -   **Payload (Corpo):** `CreateBudgetRequest`
    -   **Resposta de Sucesso (201 Created ou 200 OK):** `BudgetResponse`

-   **`DELETE /api/v1/budgets/{budget_id}`**
    -   **Sumário:** Excluir um orçamento.
    -   **Descrição:** Remove um orçamento específico.
    -   **Segurança:** Requer token JWT.
    -   **Parâmetros de Rota:** `budget_id: UUID`
    -   **Resposta de Sucesso (204 No Content):** Sem conteúdo.

### 2.3. Schemas (Pydantic/JSON) para Orçamentos

-   **`BudgetResponse`**:
    -   `id: uuid`
    -   `category_id: uuid`
    -   `category_name: string` (via JOIN com a tabela de categorias)
    -   `amount: string (Decimal)`
    -   `month: string ("YYYY-MM")`
    -   `created_at: string (date-time)`
-   **`CreateBudgetRequest`**:
    -   `category_id: uuid`
    -   `amount: string (Decimal)`
    -   `month: string ("YYYY-MM")`
