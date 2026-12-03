const form = document.querySelector('#chatForm');
const input = document.querySelector('#prompt');
const messages = document.querySelector('#messages');
const orbStage = document.querySelector('#orbStage');
const orbStatus = document.querySelector('#orbStatus');
const micButton = document.querySelector('#micButton');

const knowledge = [
  { terms: ['revolução francesa', 'frança', 'bastilha'], answer: 'A Revolução Francesa começou em 1789, em meio a uma crise financeira, desigualdade social e contestação da monarquia de Luís XVI. A tomada da Bastilha, em 14 de julho, tornou-se um símbolo da revolta. Nos anos seguintes, a França aboliu privilégios feudais, proclamou uma república e passou por períodos de grande violência e mudanças políticas.' },
  { terms: ['cleópatra', 'cleopatra'], answer: 'Cleópatra VII foi a última governante ativa do reino ptolemaico do Egito, de origem macedônica, e viveu de 69 a 30 a.C. Hábil diplomata, aliou-se a Júlio César e depois a Marco Antônio. Após a derrota de Antônio e Cleópatra por Otaviano, o Egito foi incorporado ao domínio romano.' },
  { terms: ['brasil', 'independência do brasil', 'independencia do brasil'], answer: 'A história do Brasil atravessa milhares de anos de ocupação indígena. A colonização portuguesa começou em 1500; a independência foi proclamada por Pedro de Alcântara em 7 de setembro de 1822. O país foi Império até 1889, quando a República foi proclamada. Sua história inclui a escravização de milhões de africanos, a resistência indígena e negra e profundas transformações sociais e políticas.' },
  { terms: ['segunda guerra', 'segunda guerra mundial'], answer: 'A Segunda Guerra Mundial ocorreu de 1939 a 1945. O conflito global envolveu as potências do Eixo e os Aliados, causou dezenas de milhões de mortes e incluiu o Holocausto. Terminou na Europa em maio de 1945 e no Pacífico em setembro, após a rendição japonesa. Suas consequências remodelaram fronteiras e contribuíram para a criação da ONU e o início da Guerra Fria.' },
  { terms: ['roma antiga', 'império romano', 'imperio romano'], answer: 'Roma começou, segundo a tradição, como uma cidade-Estado no século VIII a.C. Tornou-se república, expandiu-se pelo Mediterrâneo e depois virou império. O Império Romano do Ocidente terminou convencionalmente em 476 d.C.; o Império Romano do Oriente continuou por quase mil anos, até 1453.' },
  { terms: ['idade média', 'idade media'], answer: '“Idade Média” é o nome convencional dado a um longo período da história europeia, aproximadamente entre os séculos V e XV. Não foi uma época uniforme nem de estagnação: houve diferentes reinos e sociedades, expansão de cidades e comércio, universidades, intercâmbios culturais e grandes mudanças religiosas e tecnológicas. A periodização não descreve igualmente todas as regiões do mundo.' },
  { terms: ['revolução industrial', 'revolucao industrial'], answer: 'A Revolução Industrial começou na Grã-Bretanha no século XVIII e se espalhou por outras regiões. O uso de máquinas, carvão e fábricas transformou a produção, o trabalho e a vida urbana. A industrialização ocorreu em ritmos diferentes e trouxe crescimento econômico junto a condições de trabalho duras e profundas mudanças sociais.' },
  { terms: ['primeira guerra', 'primeira guerra mundial'], answer: 'A Primeira Guerra Mundial ocorreu de 1914 a 1918. O assassinato do arquiduque Francisco Ferdinando foi o estopim de uma crise entre alianças e rivalidades imperiais. A guerra de trincheiras matou milhões e terminou com o armistício de 11 de novembro de 1918; tratados posteriores redesenharam a Europa e o Oriente Médio.' },
  { terms: ['civilização egípcia', 'egito antigo', 'piramides', 'pirâmides'], answer: 'A civilização do Egito Antigo desenvolveu-se ao longo do vale do Nilo por milênios. A unificação costuma ser situada por volta de 3100 a.C. Faraós governavam um Estado com escrita hieroglífica, administração complexa e grandes projetos arquitetônicos. As pirâmides de Gizé foram construídas durante o Antigo Império, há cerca de 4.500 anos.' },
  { terms: ['china antiga', 'muralha da china'], answer: 'A história chinesa antiga reúne diversas dinastias e Estados. A dinastia Qin unificou grande parte do território em 221 a.C.; sob Qin Shi Huang, padronizaram-se moeda, escrita administrativa e medidas. Trechos de fortificações de diferentes épocas foram conectados e ampliados ao longo dos séculos; a Grande Muralha não é uma única obra construída de uma vez.' },
  { terms: ['mesopotâmia', 'mesopotamia', 'sumérios', 'sumerios'], answer: 'A Mesopotâmia, entre os rios Tigre e Eufrates, abrigou algumas das primeiras cidades e formas de escrita conhecidas, incluindo as cidades sumérias no quarto e terceiro milênios a.C. A região viu surgir diferentes reinos e impérios, com avanços em administração, astronomia e leis. “Berço da civilização” é uma simplificação: sociedades complexas também se desenvolveram independentemente em outras regiões.' },
  { terms: ['descobrimento da américa', 'descobrimento da america', 'colombo'], answer: 'A viagem de Cristóvão Colombo em 1492 conectou de forma duradoura a Europa com as Américas, mas os continentes já eram habitados por povos indígenas há milhares de anos, e navegadores nórdicos chegaram à América do Norte séculos antes. A colonização europeia trouxe conquista, epidemias, escravização e enormes transformações para as populações originárias.' }
];

const escapeHTML = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function setThinking(thinking) {
  orbStage.classList.toggle('thinking', thinking);
  orbStatus.textContent = thinking ? 'PROCESSANDO INFORMAÇÃO' : 'AGUARDANDO SUA PERGUNTA';
}

function addMessage(text, role, source = null) {
  const item = document.createElement('div');
  item.className = `message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
  const label = role === 'user' ? 'VOCÊ' : 'JARVIS';
  const sourceHTML = source ? `<p class="source-link">Fonte: <a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.title)} · Wikipédia</a></p>` : '';
  item.innerHTML = `<div class="avatar">${role === 'user' ? 'V' : 'J'}</div><div class="bubble"><div class="message-label">${label} <span>· AGORA</span></div><p>${escapeHTML(text)}</p>${sourceHTML}</div>`;
  messages.append(item);
  messages.scrollTop = messages.scrollHeight;
  return item;
}

async function searchWikipedia(query) {
  const endpoint = 'https://pt.wikipedia.org/w/api.php';
  const params = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: query, gsrlimit: '4', prop: 'extracts', exintro: '1', explaintext: '1', exchars: '1100', format: 'json', origin: '*' });
  const response = await fetch(`${endpoint}?${params}`);
  if (!response.ok) throw new Error('Falha na consulta à Wikipédia');
  const data = await response.json();
  const pages = Object.values(data.query?.pages || {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const queryWords = normalize(query).split(/\s+/).filter((word) => word.length > 2 && !['sobre', 'fale', 'conte', 'para', 'quem', 'qual', 'quando', 'onde', 'como', 'historia'].includes(word));
  const ranked = pages.map((candidate) => {
    const title = normalize(candidate.title || '');
    const extract = normalize(candidate.extract || '').slice(0, 1400);
    const score = queryWords.reduce((sum, word) => sum + (title.includes(word) ? 4 : 0) + (extract.includes(word) ? 1 : 0), 0);
    return { ...candidate, score };
  }).sort((a, b) => b.score - a.score);
  const page = ranked.find((candidate) => candidate.extract?.length > 90 && candidate.score >= Math.max(2, queryWords.length)) || ranked.find((candidate) => candidate.extract?.length > 90 && queryWords.some((word) => normalize(candidate.title).includes(word)));
  if (!page?.extract) return null;
  return { title: page.title, text: page.extract, url: `https://pt.wikipedia.org/?curid=${page.pageid}` };
}

function answerFromKnowledge(query) {
  const clean = normalize(query);
  return knowledge.find((entry) => entry.terms.some((term) => clean.includes(normalize(term))));
}

function summarize(text, max = 620) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= max) return normalized;
  const initial = normalized.slice(0, max);
  const sentenceEnd = Math.max(initial.lastIndexOf('. '), initial.lastIndexOf('! '), initial.lastIndexOf('? '));
  return `${initial.slice(0, sentenceEnd > max * 0.55 ? sentenceEnd + 1 : max).trim()}…`;
}

async function getAnswer(query) {
  const clean = normalize(query).trim().replace(/[!?.,]+$/g, '');
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|tudo bem)$/.test(clean)) {
    return { text: 'Olá! Estou aqui para conversar e ajudar a pesquisar. Pode me perguntar sobre história ou qualquer outro assunto.', source: null };
  }
  if (/^(obrigado|obrigada|valeu|tchau|ate logo)$/.test(clean)) {
    return { text: 'Por nada! Quando quiser explorar outro assunto, é só perguntar.', source: null };
  }
  if (/guerras? mundial/.test(clean) && !/primeira|segunda|1914|1939/.test(clean)) {
    return { text: 'Você quer saber sobre a Primeira Guerra Mundial (1914–1918) ou a Segunda Guerra Mundial (1939–1945)?', source: null };
  }
  if (/^(guerra mundial|guerra mundial 1|guerra mundial 2)$/.test(clean)) {
    if (clean === 'guerra mundial') return { text: 'Você quer saber sobre a Primeira Guerra Mundial (1914–1918) ou a Segunda Guerra Mundial (1939–1945)?', source: null };
  }
  const apiUrl = window.JARVIS_API_URL || '/api/chat';
  if (apiUrl) {
    const history = [...messages.querySelectorAll('.message')].slice(-11, -1).map((item) => ({ role: item.classList.contains('user-message') ? 'user' : 'assistant', content: item.querySelector('.bubble p')?.textContent || '' }));
    try {
      const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: query, history }) });
      const result = await response.json();
      if (!response.ok) return { text: result.error || 'Não consegui conectar à IA agora. Tente novamente.', source: null };
      if (result.answer) return { text: result.answer, source: result.source || null };
      return { text: 'A IA não retornou uma resposta. Tente reformular a pergunta.', source: null };
    } catch {
      return { text: 'Não consegui conectar ao servidor da IA. Confira sua conexão e tente novamente.', source: null };
    }
  }
  const local = answerFromKnowledge(query);
  if (local) {
    try {
      const result = await searchWikipedia(query);
      if (result) return { text: `${local.answer}\n\nPara aprofundar: ${summarize(result.text, 370)}`, source: result };
    } catch { /* Resposta local continua disponível sem rede. */ }
    return { text: local.answer, source: null };
  }
  try {
    const searchQuery = query.replace(/^(o que foi|quem foi|quem era|quando aconteceu|quando começou|me fale sobre|fale sobre|pesquise sobre|pesquise|conte sobre|conte|explique|qual foi|qual é)\s+/i, '').replace(/[?!.]+$/g, '').trim();
    const result = await searchWikipedia(searchQuery);
    if (result) return { text: summarize(result.text), source: result };
  } catch { /* Informamos a limitação de conectividade abaixo. */ }
  return { text: 'Não encontrei uma página claramente relacionada à sua pergunta na Wikipédia. Tente incluir o nome específico do assunto para eu pesquisar com mais precisão.', source: null };
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 1;
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find((voice) => voice.lang.toLowerCase().startsWith('pt-br')) || voices.find((voice) => voice.lang.toLowerCase().startsWith('pt')) || null;
  window.speechSynthesis.speak(utterance);
}

async function submitQuestion(question) {
  const query = question.trim();
  if (!query) return;
  addMessage(query, 'user');
  input.value = '';
  setThinking(true);
  const placeholder = addMessage('Estou pesquisando fontes e organizando uma resposta…', 'assistant');
  placeholder.querySelector('.bubble p').classList.add('typing');
  const answer = await getAnswer(query);
  placeholder.remove();
  addMessage(answer.text, 'assistant', answer.source);
  setThinking(false);
  speak(answer.text.split('\n\nPara aprofundar:')[0]);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  submitQuestion(input.value);
});

document.querySelectorAll('.suggestion').forEach((button) => button.addEventListener('click', () => submitQuestion(button.dataset.prompt)));

document.querySelector('#historyToggle').addEventListener('click', () => {
  messages.innerHTML = '<div class="message assistant-message welcome-message"><div class="avatar">J</div><div class="bubble"><div class="message-label">JARVIS <span>· AGORA</span></div><p>Conversa reiniciada. O que gostaria de explorar?</p></div></div>';
  window.speechSynthesis?.cancel();
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.interimResults = false;
  micButton.addEventListener('click', () => {
    micButton.classList.add('listening');
    orbStatus.textContent = 'OUVINDO VOCÊ';
    recognition.start();
  });
  recognition.onresult = (event) => { input.value = event.results[0][0].transcript; input.focus(); };
  recognition.onerror = () => { orbStatus.textContent = 'NÃO FOI POSSÍVEL OUVIR'; };
  recognition.onend = () => { micButton.classList.remove('listening'); if (!orbStage.classList.contains('thinking')) orbStatus.textContent = 'AGUARDANDO SUA PERGUNTA'; };
} else {
  micButton.title = 'Reconhecimento de voz não está disponível neste navegador';
  micButton.addEventListener('click', () => addMessage('O reconhecimento de voz não está disponível neste navegador. Tente no Chrome ou Edge, ou digite sua pergunta.', 'assistant'));
}

function updateClock() {
  document.querySelector('#clock').textContent = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
}
updateClock();
setInterval(updateClock, 1000);
