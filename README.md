# 🏥 Vitaly Web — Plataforma de Prontuário Digital e Gestão de Saúde

Bem-vindo ao repositório do **Vitaly Web**!

O **Vitaly** foi desenvolvido para ser um ecossistema completo de saúde pessoal, permitindo que usuários gerenciem tratamentos, organizem exames, acompanhem seu histórico médico e tenham acesso rápido a informações críticas em situações de emergência.

---

# 🚀 Como executar o projeto

Antes de começar, certifique-se de possuir o **Node.js** instalado em sua máquina.

## 1. Clone o repositório

```bash
git clone <url-do-repositorio>
```

## 2.  Liberar execução de scripts 
Abra o powershell como **admnistrador** e mude a política de execução para evitar bloqueios do sistema:

```
Set-ExecutionPolicy Unrestricted -Force
```

## 3. Instale as dependências

```bash
npm install
```

## 4. Configure as variáveis de ambiente

Copie o arquivo `.env.example` e renomeie para:

```text
.env
```

Configure a URL do backend, caso seja necessário.
* **VITE_API_BASE_URL**:
    * **http://localhost:8000/api**

## 5. Execute o projeto

```bash
npm run dev
```

Após iniciar o servidor, abra o endereço exibido no terminal (geralmente):

```
http://localhost:5173
```

---

# 📁 Estrutura do Projeto

```
vitaly-web/
├── public/                # Arquivos públicos (favicon, manifest, etc.)

└── src/
    ├── assets/            # Imagens, ilustrações e ícones
    ├── components/        # Componentes reutilizáveis da interface
    ├── config/            # Configurações globais
    ├── contexts/          # Context API (estado global)
    ├── features/          # Módulos da aplicação
    ├── hooks/             # Custom Hooks
    ├── lib/               # Configuração de bibliotecas
    ├── routes/            # Rotas e proteção de páginas
    ├── services/          # Comunicação com o backend
    ├── types/             # Tipagens do TypeScript
    └── utils/             # Funções auxiliares
```

---

# 📚 Organização das Pastas

Para evitar conflitos entre os integrantes da equipe, o projeto foi dividido em módulos e responsabilidades bem definidas.

Pense na aplicação como uma fábrica: cada pasta possui uma função específica.

---

## 🎨 `src/components`

Contém componentes reutilizáveis que podem ser utilizados em qualquer parte da aplicação.

### `ui/`

Componentes básicos da interface.

Exemplos:

- Buttons
- Inputs
- Cards
- Modais
- Alerts

### `layout/`

Componentes estruturais da aplicação.

Exemplos:

- Header
- Sidebar
- Footer

### `feedback/`

Componentes responsáveis pelo feedback ao usuário.

Exemplos:

- Loading
- Skeleton
- Spinner
- Toasts
- Mensagens de erro

---

## 🧩 `src/features`

Esta é a pasta mais importante do projeto.

Cada pasta representa um módulo de negócio da aplicação.

```
features/
│
├── auth/
├── health-record/
├── treatments/
├── emergency/
└── care/
```

### `auth/`

Responsável por:

- Login
- Cadastro
- Recuperação de senha
- Autenticação

### `health-record/`

Responsável por:

- Prontuário Digital
- Upload de exames
- Vacinas
- Histórico médico

### `treatments/`

Responsável por:

- Cadastro de medicamentos
- Controle de estoque
- Agenda de doses
- Linha do tempo do tratamento

### `emergency/`

Responsável por:

- Perfil crítico
- Alergias
- Tipo sanguíneo
- QR Code de emergência
- Botão SOS

### `care/`

Responsável por:

- Cuidado compartilhado
- Gestão de idosos
- Gestão de crianças
- Gestão de cuidadores

---


> 💡 **Regra de Ouro**
>
> Se um componente será utilizado apenas dentro de um módulo específico, ele deve ficar dentro da própria pasta da feature.
>
> Exemplo:
>
> ```
> features/
> └── treatments/
>     └── components/
>         └── TreatmentCard.tsx
> ```
>
> Evite colocar componentes específicos dentro de `src/components`.

---

## 🧠 `src/contexts`

Armazena estados globais da aplicação.

Exemplos:

- Usuário autenticado
- Perfil selecionado
- Tema
- Modo de visualização

### Exemplos

- `AuthContext`
- `ViewModeContext`

---

## 🌐 `src/lib`

Configuração das bibliotecas utilizadas pela aplicação.

Exemplos:

- Axios
- React Query
- TanStack Query

---

## 🔗 `src/services`

Responsável pela comunicação com o backend.

Aqui ficam funções que realizam chamadas HTTP.

Exemplos:

```ts
loginUser()
getTreatments()
createTreatment()
deleteTreatment()
```

---

## 📐 `src/types`

Define todas as tipagens utilizadas pelo TypeScript.

Exemplos:

### `user.ts`

```ts
User
Profile
```

### `treatment.ts`

```ts
Treatment
Medication
Dose
```

---

## 🛠️ `src/utils`

Contém funções auxiliares reutilizáveis.

Exemplos:

### Formatação de datas

```ts
formatDate()
```

Converte:

```
2026-08-01
```

Para:

```
01/08/2026
```

### Máscaras

```ts
formatCPF()
formatPhone()
```

Responsáveis por aplicar máscaras durante a digitação.

---

# ⚠️ Boas Práticas

## 🔒 Variáveis de ambiente

Nunca envie o arquivo:

```
.env.example
```

Ele contém configurações locais e já está listado no `.gitignore`.

---

## 📝 TypeScript

Sempre utilize:

- `.ts`
- `.tsx`

Evite utilizar:

```ts
any
```

Sempre prefira criar interfaces ou types.

---

## 📄 Nomeação de arquivos

### Componentes

Utilize **PascalCase**.

✅ Exemplos:

```
Button.tsx
TreatmentCard.tsx
EmergencyModal.tsx
```

---

### Hooks e utilitários

Utilize **camelCase**.

✅ Exemplos:

```
useAuth.ts
useTheme.ts
formatDate.ts
formatCPF.ts
```

---

# 🌱 Padrão de Commits

Faça commits pequenos e objetivos.

### ❌ Evite

```
alterações
```

```
arrumei o código
```

```
mudanças
```

---

### ✅ Prefira

```
feat: adiciona componente de botão do modo idoso
```

```
fix: corrige formatação da data dos exames
```

```
refactor(treatments): reorganiza estrutura da feature de tratamentos
```

```
docs: atualiza README do projeto
```

---

# 👥 Equipe

Projeto desenvolvido como Trabalho de Conclusão de Curso (TCC) do curso de **Desenvolvimento de Sistemas** do **SENAI Mariano Ferraz**.