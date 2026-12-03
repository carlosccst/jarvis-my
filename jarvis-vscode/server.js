import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
app.use(express.json({ limit: '32kb' }));
app.use(express.static(here));

app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
  if (!message) return res.status(400).json({ error: 'Escreva uma pergunta.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'Configure OPENAI_API_KEY no arquivo .env.' });
  const normalizedMessage = message.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  if (/guerras? mundial/.test(normalizedMessage) && !/primeira|segunda|1914|1939/.test(normalizedMessage)) {
    return res.json({ answer: 'Você quer saber sobre a Primeira Guerra Mundial (1914–1918) ou a Segunda Guerra Mundial (1939–1945)?', source: null });
  }
  try {
    const messages = history.filter((item) => ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
      .map((item) => ({ role: item.role, content: item.content.slice(0, 2000) }));
    messages.push({ role: 'user', content: message });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Você é Jarvis, um assistente conversacional inteligente, útil, cuidadoso e natural. Responda sempre em português do Brasil. Entenda a intenção e o contexto da conversa e responda ao assunto exato da pergunta; nunca responda com um tópico aleatório. Para perguntas factuais, históricas ou sobre acontecimentos, pesquise primeiro na Wikipédia em português usando pesquisar_wikipedia e use somente resultados claramente relacionados à pergunta. Para cumprimentos, conversa casual e pedidos criativos, responda diretamente sem pesquisa. Se não encontrar uma fonte relacionada, deixe claro que não encontrou. Não invente fatos nem diga que tem consciência. Se a pessoa disser apenas guerra mundial sem especificar qual, pergunte se é a Primeira ou a Segunda Guerra Mundial.' },
        ...messages
      ],
      tools: [{ type: 'function', function: { name: 'pesquisar_wikipedia', description: 'Obrigatório antes de responder perguntas factuais, históricas ou sobre acontecimentos. Pesquise somente o tópico específico perguntado. Não use para cumprimentos, conversa casual ou pedidos criativos.', parameters: { type: 'object', properties: { busca: { type: 'string', description: 'Nome específico do assunto perguntado, sem a frase inteira da pergunta.' } }, required: ['busca'], additionalProperties: false } } }],
      tool_choice: 'auto',
      temperature: 0.4
    });
    let answer = completion.choices[0]?.message?.content || '';
    let source = null;
    const toolCall = completion.choices[0]?.message?.tool_calls?.find((item) => item.function.name === 'pesquisar_wikipedia');
    if (toolCall) {
      const args = JSON.parse(toolCall.function.arguments);
      const search = await fetch(`https://pt.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: args.busca, gsrlimit: '5', prop: 'extracts', exintro: '1', explaintext: '1', exchars: '1800', format: 'json', origin: '*' })}`);
      if (search.ok) {
        const data = await search.json();
        const pages = Object.values(data.query?.pages || {});
        const terms = args.busca.toLocaleLowerCase('pt-BR').split(/\s+/).filter((word) => word.length > 3);
        const page = pages.map((item) => ({ ...item, score: terms.reduce((sum, word) => sum + ((item.title || '').toLocaleLowerCase('pt-BR').includes(word) ? 3 : 0) + ((item.extract || '').toLocaleLowerCase('pt-BR').includes(word) ? 1 : 0), 0) })).sort((a, b) => b.score - a.score)[0];
        if (page?.extract && page.score > 0) {
          source = { title: page.title, url: `https://pt.wikipedia.org/?curid=${page.pageid}` };
          const followUp = await client.chat.completions.create({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', temperature: 0.4, messages: [
            { role: 'system', content: 'Responda em português do Brasil, diretamente ao que a pessoa perguntou. Use o texto de pesquisa como fonte; não inclua assuntos alheios.' },
            ...messages,
            { role: 'user', content: `Pergunta: ${message}\n\nResultado da Wikipédia (${page.title}):\n${page.extract}\n\nResponda à pergunta usando este contexto.` }
          ] });
          answer = followUp.choices[0]?.message?.content || page.extract;
        }
      }
    }
    res.json({ answer: answer || 'Não consegui gerar uma resposta agora. Tente reformular a pergunta.', source });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Não consegui responder agora. Confira a chave de API e tente novamente.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Jarvis disponível na porta ${port}`));
