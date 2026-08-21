# Componentes Base do Design System

Este diretório contém componentes reutilizáveis da interface do Vitaly.

## Button

O `Button` aceita três variantes visuais e três tamanhos.

### Variantes

- `primary`: ação principal.
- `secondary`: ação alternativa com destaque leve.
- `outline`: ação secundária com borda.

### Tamanhos

- `sm`: botão pequeno.
- `md`: tamanho padrão.
- `lg`: botão grande.

### Exemplo

```tsx
import { Button } from '@/components/ui/Button';

<Button>Salvar</Button>

<Button variant="secondary" size="lg">
  Continuar
</Button>

<Button variant="outline" size="sm">
  Cancelar
</Button>
```

### Estado de carregamento

Use `isLoading` para desabilitar o botão durante uma operação. A propriedade `loadingText` permite personalizar a mensagem exibida.

```tsx
<Button isLoading loadingText="Salvando...">
  Salvar alterações
</Button>
```

O componente também aceita as propriedades nativas de um elemento HTML `button`, como `type`, `onClick` e `disabled`.

## Input

O `Input` é baseado no elemento HTML `input` e aceita propriedades nativas, além de label e mensagens de validação.

### Exemplo básico

```tsx
import { Input } from '@/components/ui/Input';

<Input
  id="email"
  label="E-mail"
  type="email"
  placeholder="seuemail@exemplo.com"
/>
```

### Texto auxiliar

Use `helperText` para orientar a pessoa usuária quando não existe erro.

```tsx
<Input
  id="password"
  label="Senha"
  type="password"
  helperText="A senha deve ter pelo menos 8 caracteres."
/>
```

### Mensagem de erro

A validação é realizada pelo formulário ou pela página que utiliza o componente. O `Input` recebe a mensagem pela propriedade `error` e apresenta o estado visual correspondente.

```tsx
<Input
  id="email"
  label="E-mail"
  value={email}
  error={!email ? 'O e-mail é obrigatório.' : undefined}
  onChange={(event) => setEmail(event.target.value)}
/>
```

Quando `error` é informado, o campo recebe `aria-invalid` e a mensagem é associada ao input com `aria-describedby`.

## Card

O `Card` organiza conteúdo em duas partes opcionais: `Card.Header` e `Card.Body`.

```tsx
import { Card } from '@/components/ui/Card';

<Card>
  <Card.Header>
    <h2>Dados pessoais</h2>
  </Card.Header>

  <Card.Body>
    <p>Conteúdo principal do card.</p>
  </Card.Body>
</Card>
```

As partes também podem receber propriedades nativas e `className` para ajustes específicos:

```tsx
<Card>
  <Card.Header className="flex items-center justify-between">
    <h2>Medicamentos</h2>
    <Button size="sm">Adicionar</Button>
  </Card.Header>

  <Card.Body className="space-y-4">
    <p>Lista de medicamentos cadastrados.</p>
  </Card.Body>
</Card>
```

Os componentes usam as cores, bordas, espaçamentos e raios definidos no Design System do projeto.
