# Jarvis em JavaScript: VS Code e Render

Esta versão usa um modelo de linguagem no servidor para conversar em português e pesquisar perguntas factuais na Wikipédia. A busca só é feita para o assunto perguntado; cumprimentos e conversa casual recebem resposta direta. O sistema não tem consciência.

## Publicar no Render

1. Baixe `jarvis-render.zip` e extraia a pasta `jarvis-vscode`.
2. Crie um repositório no GitHub e envie os arquivos desta pasta para ele. Não envie o arquivo `.env` nem sua chave da API.
3. No Render, escolha **New → Blueprint** e conecte o repositório. O Render detecta `render.yaml` e prepara o serviço web.
4. Quando o Render pedir `OPENAI_API_KEY`, informe uma chave de API válida. A chave é armazenada como variável secreta do serviço e não deve ser colocada em `app.js` ou em outro arquivo público.
5. Confirme a criação e aguarde o deploy. Abra o endereço `https://...onrender.com` que o Render mostrar.

O serviço usa `npm install` e `npm start`, lê a porta fornecida pelo Render e atende a interface e a API no mesmo domínio. O modelo configurado por padrão é `gpt-4o-mini`; é possível definir `OPENAI_MODEL` nas variáveis do serviço para outro modelo de chat habilitado na sua conta.

## Rodar localmente no VS Code

1. Instale Node.js LTS e abra esta pasta no VS Code.
2. No terminal integrado, rode `npm install`.
3. Copie `.env.example` para `.env` e preencha `OPENAI_API_KEY` com sua chave privada.
4. Rode `npm start` e abra `http://localhost:3000`.

A utilização da API requer internet e uma conta com acesso e créditos disponíveis. O código não consegue incluir literalmente todo o conhecimento do mundo; ele responde com o modelo e pode consultar a Wikipédia em português.

## Arquivos

- `index.html`, `style.css`, `app.js`: interface, esfera, voz e chat.
- `server.js`: API de conversa e pesquisa, mantendo a chave no servidor.
- `package.json`: dependências e comando de início.
- `render.yaml`: configuração do deploy no Render.
- `.env.example`: exemplo de configuração local, sem chave real.
