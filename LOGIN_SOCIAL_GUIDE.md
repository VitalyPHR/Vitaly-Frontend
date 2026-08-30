# Login social com Google - integração completa

## Visão geral

Este fluxo conecta o backend do Django com o frontend React para autenticação social do Google, mantendo a estrutura já existente de usuários, perfis e cookies JWT.

## Arquitetura

- Frontend: React + Vite + Axios + React Query
- Backend: Django + DRF + allauth + dj-rest-auth
- Autenticação: JWT em cookies HttpOnly
- Persistência: PostgreSQL via modelos do app `apps.users`
- Segurança: cookies com `HttpOnly`, `SameSite=Lax`, `secure` conforme ambiente, e `SocialApp` validado pelo provider

## Backend já existente

O endpoint social já estava configurado em:

- `backend/apps/users/urls.py`
- `backend/apps/users/views/custom_social_login_view.py`

Rota disponível:

- `POST /api/auth/social/login/`

Payload esperado:

```json
{
  "provider": "google",
  "access_token": "ya29.a0Ad..."
}
```

O backend realiza as seguintes etapas:

1. Valida `provider` e `access_token`
2. Busca o `SocialApp` relacionado ao provider no banco
3. Chama o adapter do Allauth para validar o token do Google
4. Cria ou recupera o usuário
5. Cria perfil e consentimentos, quando necessário
6. Gera JWT e coloca nos cookies `vitaly_access`, `vitaly_refresh` e `vitaly_fingerprint`
7. Retorna o usuário autenticado

## Modelo e banco

Os dados do usuário ficam no modelo `User` em:

- `backend/apps/users/models/user.py`

Além disso, a autenticação social aproveita os modelos do Django Allauth:

- `SocialApp`
- `SocialToken`
- `SocialAccount`

Esses registros ficam persistidos no banco de dados e fazem a ponte entre o provedor OAuth e o usuário local.

## Conexão com o frontend

No frontend, foi adicionada a ligação para o endpoint social em:

- `src/services/authService.ts`
- `src/contexts/AuthContext.tsx`
- `src/contexts/AuthProvider.tsx`

A função usada foi:

```ts
await authService.socialLogin('google', accessToken, idToken);
```

Isso chama o backend em:

```ts
api.post('/auth/social/login/', payload)
```

## Botão de login Google na tela

O botão de login social foi conectado na tela de login em:

- `src/features/auth/pages/LoginPage.tsx`

O fluxo é:

1. Usuário clica em "Continuar com Google"
2. Frontend lê `VITE_GOOGLE_CLIENT_ID`
3. Carrega o SDK Google Identity Services
4. Solicita access token do provedor
5. Envia para `/api/auth/social/login/`
6. Backend autentica e retorna o usuário
7. App navega para o dashboard

## Segurança aplicada

- Cookies HttpOnly para tokens JWT
- Configuração de `SameSite` e `secure` no backend
- `AllowAny` apenas na rota de autenticação social
- Validação do provider via `SocialApp`
- Uso do `User` local e do cadastro do Allauth para manter rastreio do provedor
- Uso de `VITE_GOOGLE_CLIENT_ID` no frontend sem expor segredo

## Escalabilidade

A estrutura foi pensada para crescer com novos provedores:

- `provider` é enviado pelo frontend
- backend usa um `ADAPTER_MAP` no view social
- basta adicionar outro provedor e `SocialApp` correspondente
- isso elimina acoplamento rígido ao Google

## Variáveis de ambiente necessárias

### Frontend

Arquivo sugerido: `.env`

```env
VITE_API_BASE_URL=http://localhost:80/api
VITE_GOOGLE_CLIENT_ID=SEU_CLIENT_ID_GOOGLE
```

### Backend

No `backend/.env` ou variáveis do ambiente, configure as chaves de autenticação do Google/Allauth e os dados do banco Postgres.

## Configuração no banco / Django Admin

No admin do Django, configure o objeto `SocialApp` com:

- provider: `google`
- client id
- secret key
- sites: `example.com` ou o site atual

Sem esse registro, o backend responde com erro de configuração do provider.

## Verificação executada

Foi executado o build do frontend com sucesso:

```bash
cd "c:/Users/AMD/Documents/GitHub/Vitaly-Frontend" && npm run build
```

Resultado verificado: build concluído com sucesso e sem erros de compilação.

## Próximos passos

1. Criar o arquivo `.env` no frontend com `VITE_GOOGLE_CLIENT_ID`
2. Configurar o `SocialApp` do Google no Django admin
3. Testar o fluxo real com uma conta Google autenticada
4. Adicionar rota de logout social, se necessário
5. Opcionalmente, criar fluxo de callback para providers com redirect mais avançado

## Arquivos principais alterados

- `src/features/auth/pages/LoginPage.tsx`
- `src/services/authService.ts`
- `src/contexts/AuthContext.tsx`
- `src/contexts/AuthProvider.tsx`
- `src/vite-env.d.ts`
- `index.html`
- `tsconfig.app.json`

## Observação importante

O backend já tinha a rota social pronta; a integração por completo foi realizada no frontend para conectar o botão do Google ao endpoint real, preservando segurança e escalabilidade.
