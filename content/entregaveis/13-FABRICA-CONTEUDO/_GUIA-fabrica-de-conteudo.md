# Fábrica de Conteúdo: guia de uso

A Fábrica de Conteúdo é um sistema que roda no seu PC e ajuda a produzir Reels a partir de perfis de referência (por exemplo, concorrentes gringos):

- **Reels do dia:** toda madrugada, ele busca os Reels mais vistos dos últimos dias de até 5 perfis que você escolher, sem repetir. Também transcreve o que é falado em cada vídeo.
- **Roteiros:** com um clique, a IA transforma um desses Reels num roteiro em português. Depois você pode adaptar o roteiro ao seu jeito de falar ou encaixar em 30, 45 ou 60 segundos.
- **Teleprompter:** você grava lendo o roteiro no celular, aberto por um QR code no Wi-Fi de casa.

Cada pessoa usa **as próprias contas**: a sua assinatura do Claude, o seu banco no Supabase e o seu crédito no Apify. Ninguém compartilha dados com ninguém.

---

## Do que você precisa

| O quê | Custo | Onde |
|---|---|---|
| Windows 10 ou 11 | — | — |
| Python 3.13 | grátis | python.org |
| Claude Code, logado na sua assinatura do Claude | já incluso na assinatura (Pro ou Max) | claude.com/claude-code |
| Conta no Supabase (banco de dados e login) | grátis | supabase.com |
| Conta no Apify (busca dos Reels) | grátis, sem cartão | apify.com |

O sistema não usa chave de API da Anthropic. A IA roda pela sua assinatura do Claude, através do Claude Code instalado no PC.

---

## Passo 1: Instalar o Python e o Claude Code

1. Instale o **Python 3.13** pelo site python.org. Na primeira tela do instalador, marque **"Add Python to PATH"**.
2. Instale o **Claude Code** seguindo as instruções de claude.com/claude-code.
3. Abra o **PowerShell**, digite `claude` e faça login com a sua conta do Claude. Quando ele abrir sem pedir login, está pronto. Feche com `/exit`.

## Passo 2: Descompactar o projeto

1. Descompacte o arquivo `fabrica-de-conteudo.zip` numa pasta fixa, por exemplo `Documentos\fabrica-de-conteudo`. Não deixe o projeto dentro de Downloads, porque a busca da madrugada depende de a pasta continuar no mesmo lugar.
2. Abra a pasta, clique na barra de endereço do Explorer, digite `powershell` e aperte Enter. Um PowerShell abre já dentro da pasta.
3. Rode estes dois comandos, um de cada vez:

```powershell
py -3.13 -m venv .venv
```

```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

O segundo leva alguns minutos.

## Passo 3: Criar o banco no Supabase

1. Entre no supabase.com e crie um **projeto novo** (por exemplo, "fabrica-de-conteudo"). Guarde a senha do banco num lugar seguro.
2. No menu da esquerda, abra **SQL Editor**. Abra o arquivo `supabase/schema.sql` do projeto no Bloco de Notas, copie tudo, cole no editor e clique em **Run**.
   - Se aparecer um aviso sobre RLS ou "operação destrutiva", clique em **Run and enable RLS**. O arquivo já liga essa proteção, que garante que cada usuário só vê os próprios dados.
   - O resultado deve ser "Success".
3. Abra **Authentication → URL Configuration**:
   - Em **Site URL**, coloque `http://localhost:8000`.
   - Em **Redirect URLs**, adicione `http://localhost:8000/nova-senha`.
   - Clique em salvar.
4. *(Opcional, mas mais simples)* Em **Authentication → Sign In / Providers → Email**, desligue **"Confirm email"**. Assim você entra direto, sem precisar confirmar pelo e-mail.

## Passo 4: Pegar o token do Apify

No apify.com, abra **Settings → API & Integrations** e copie o **Personal API token**.

O plano grátis dá US$ 5 de crédito por mês. O sistema confere o saldo antes de cada busca e **nunca passa do limite grátis**: se o crédito estiver acabando, a busca não roda e a tela avisa. Com 5 perfis, o gasto fica em torno de US$ 4 por mês no pior caso.

## Passo 5: Colocar as suas chaves no `.env`

1. Na pasta do projeto, copie o arquivo **`.env.example`** e renomeie a cópia para **`.env`**. Se o Windows reclamar do nome começando com ponto, use exatamente `.env`.
2. Abra o `.env` no Bloco de Notas e preencha cada linha:

| Linha | Onde pegar |
|---|---|
| `SUPABASE_URL` | Supabase → **Project Settings → Data API** → "Project URL" (algo como `https://xxxx.supabase.co`, sem nada depois de `.co`) |
| `SUPABASE_ANON_KEY` | Supabase → **Project Settings → API Keys** → chave **publishable** (ou "anon") |
| `SUPABASE_SERVICE_ROLE_KEY` | mesma página → chave **secret** (ou "service_role") |
| `APIFY_TOKEN` | o token do Passo 4 |

3. Salve o arquivo.

O `.env` guarda as suas chaves. **Não envie esse arquivo para ninguém**, principalmente a chave `secret`/`service_role`, que dá acesso total ao seu banco.

## Passo 6: Abrir o sistema

1. Dê dois cliques em **`iniciar.bat`**. Uma janela preta abre e, alguns segundos depois, o sistema aparece no navegador em `http://localhost:8000`.
2. Se o Windows perguntar sobre o **Firewall**, marque **"Redes privadas"** e clique em **Permitir**. É isso que deixa o celular abrir o teleprompter pelo Wi-Fi.
3. Clique em **Criar conta**, use o seu e-mail e uma senha com pelo menos 8 caracteres e depois **entre**. Se você não desligou a confirmação de e-mail no Passo 3, clique primeiro no link que chegar no e-mail.
4. **Deixe a janela preta aberta** enquanto usa o sistema. Fechar a janela desliga o sistema.
5. **Importante:** depois de criar a sua conta, volte ao Supabase, abra **Authentication → Sign In / Providers** e desligue **"Allow new users to sign up"**. Assim ninguém no seu Wi-Fi consegue criar conta e gastar a sua assinatura do Claude e o seu crédito do Apify.

Dica: clique com o botão direito em `iniciar.bat` → **Criar atalho** e coloque o atalho na Área de Trabalho.

## Passo 7: Ligar a busca da madrugada

Dê dois cliques em **`agendar_busca.bat`**, uma vez só. Isso cria no Agendador de Tarefas do Windows a tarefa **"Fabrica de Conteudo - Busca"**, que roda todo dia às 03:00.

- O PC precisa estar **ligado e com o seu usuário logado** às 03:00. A tela bloqueada não atrapalha, e a janela do sistema não precisa estar aberta.
- Se o PC estiver desligado nesse horário, aquele dia fica sem busca. Você pode usar o botão **Buscar agora** a qualquer momento.
- Para desligar a busca automática, abra o **Agendador de Tarefas** do Windows e apague a tarefa "Fabrica de Conteudo - Busca".

---

## Como usar no dia a dia

1. **Meu perfil:** preencha o que a sua empresa vende, para quem vende e os seus diferenciais. Cole também alguns textos seus que deram certo (roteiros, legendas, transcrições) e clique em **Analisar meu jeito de falar**. Confira o resumo que a IA escreve, corrija se precisar e clique em **Salvar perfil**.
2. **Reels do dia:** na coluna da direita, adicione até 5 perfis de referência (o @ ou o link do Instagram) e clique em **Buscar agora**. A busca leva de 3 a 5 minutos, e a página se atualiza sozinha quando termina.
3. Em um Reels que você gostou, clique em **Roteirizar**. Em até 1 minuto, aparece um roteiro fiel à referência, já traduzido para o português.
4. No editor do roteiro, você pode:
   - **Adaptar ao meu jeito:** reescreve o roteiro no seu tom de voz.
   - **30s / 45s / 60s:** encaixa o roteiro nessa duração.
   - Editar o texto à mão e clicar em **Salvar versão**.

   Cada ação cria uma **versão nova**, e as anteriores continuam guardadas na lista à direita.
5. **Gravar:** aponte a câmera do celular, conectado ao mesmo Wi-Fi do PC, para o QR code do roteiro. O teleprompter abre no celular. Depois de gravar, marque o roteiro como **Gravado**.

Na primeira transcrição, o sistema baixa o modelo de reconhecimento de fala, que tem uns 500 MB. Por isso a primeira busca demora um pouco mais.

---

## Cuidados

- **O Supabase grátis pausa depois de 7 dias sem uso.** A busca diária evita isso. Se o PC ficar uma semana desligado, entre no painel do Supabase e clique em **Restore** no projeto.
- **Use o sistema só no Wi-Fi de casa ou do escritório.** Dentro da rede, ele não usa conexão criptografada.
- **Esqueci a senha:** o link que chega no e-mail abre o sistema neste PC. Abra esse e-mail no computador, não no celular.

## Se algo der errado

| O que aparece | O que fazer |
|---|---|
| "Falta a variável ... no arquivo .env" | Confira o Passo 5: o arquivo precisa se chamar exatamente `.env` e ter as 4 linhas preenchidas. |
| "Claude Code não encontrado" ou "não respondeu" | Abra o PowerShell, rode `claude` e faça login de novo. |
| "Token do Apify inválido" | Copie o token de novo (Passo 4), cole no `.env`, feche a janela preta e abra o `iniciar.bat` de novo. |
| "Confirme seu e-mail antes de entrar" | Clique no link do e-mail do Supabase ou desligue "Confirm email" (Passo 3, item 4). |
| "Busca pulada: crédito do Apify perto do limite" | O crédito grátis do mês está acabando. Ele renova no mês seguinte. |
| O celular não abre o teleprompter | Confira se o celular está no mesmo Wi-Fi do PC e se o Firewall foi liberado para redes privadas (Passo 6). |
| `py` não é reconhecido | Reinstale o Python marcando "Add Python to PATH". |
