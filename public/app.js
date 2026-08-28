const chatBox     = document.getElementById('chatBox');
const input       = document.getElementById('questionInput');
const sendBtn     = document.getElementById('sendBtn');
const sendLabel   = document.getElementById('sendLabel');
const sendSpinner = document.getElementById('sendSpinner');

let history = [];

marked.setOptions({ breaks: true, gfm: true });

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    input.value = chip.dataset.q;
    input.focus();
    sendQuestion();
  });
});

input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendQuestion();
  }
});

input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';
});

async function sendQuestion() {
  const question = input.value.trim();
  if (!question || sendBtn.disabled) return;

  appendMessage('user', question);
  history.push({ role: 'user', content: question });
  input.value = '';
  input.style.height = 'auto';

  setLoading(true);
  const typingEl = appendTyping();

  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history: history.slice(0, -1) })
    });

    typingEl.remove();
    setLoading(false);

    const bubble = appendStreamBubble();
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6);
        if (payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload);
          if (parsed.error) { bubble.innerHTML = `Fel: ${parsed.error}`; return; }
          if (parsed.text) { fullText += parsed.text; bubble.innerHTML = marked.parse(fullText); }
        } catch {}
      }
    }

    history.push({ role: 'assistant', content: fullText });
  } catch {
    typingEl.remove();
    appendMessage('bot', 'Kunde inte ansluta till servern.');
    setLoading(false);
  }
}

function appendMessage(role, text) {
  const isUser = role === 'user';
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-end gap-2.5';
  wrapper.style.animation = isUser
    ? 'slideRight .35s cubic-bezier(.16,1,.3,1) both'
    : 'slideLeft .35s cubic-bezier(.16,1,.3,1) both';

  if (isUser) wrapper.style.flexDirection = 'row-reverse';

  const avatar = document.createElement('div');
  avatar.className = 'w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 border border-white/10';
  avatar.style.background = isUser
    ? 'linear-gradient(135deg,#c9a84c,#b8943e)'
    : '#1a1a1a';
  avatar.textContent = isUser ? '👤' : '⚖️';

  const bubble = document.createElement('div');
  bubble.style.maxWidth = '75%';
  bubble.style.padding = '.75rem 1rem';
  bubble.style.borderRadius = isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px';
  bubble.style.fontSize = '.875rem';
  bubble.style.lineHeight = '1.7';
  bubble.style.border = '1px solid';

  if (isUser) {
    bubble.style.background = '#1a1408';
    bubble.style.borderColor = 'rgba(201,168,76,.25)';
    bubble.style.color = '#e8dfc0';
    bubble.style.whiteSpace = 'pre-wrap';
    bubble.textContent = text;
  } else {
    bubble.style.background = '#161616';
    bubble.style.borderColor = 'rgba(201,168,76,.1)';
    bubble.style.color = '#d0c8b8';
    bubble.className = 'md';
    bubble.innerHTML = marked.parse(text);
  }

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  chatBox.appendChild(wrapper);
  if (isUser) chatBox.scrollTop = chatBox.scrollHeight;
  return wrapper;
}

function appendStreamBubble() {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-end gap-2.5';
  wrapper.style.animation = 'slideLeft .35s cubic-bezier(.16,1,.3,1) both';

  const avatar = document.createElement('div');
  avatar.className = 'w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 border border-white/10';
  avatar.style.background = '#1a1a1a';
  avatar.textContent = '⚖️';

  const bubble = document.createElement('div');
  bubble.className = 'md';
  bubble.style.maxWidth = '75%';
  bubble.style.padding = '.75rem 1rem';
  bubble.style.borderRadius = '18px 18px 18px 4px';
  bubble.style.fontSize = '.875rem';
  bubble.style.lineHeight = '1.7';
  bubble.style.border = '1px solid rgba(201,168,76,.1)';
  bubble.style.background = '#161616';
  bubble.style.color = '#d0c8b8';

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  chatBox.appendChild(wrapper);
  return bubble;
}

function appendTyping() {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-end gap-2.5';
  wrapper.style.animation = 'slideLeft .35s cubic-bezier(.16,1,.3,1) both';

  wrapper.innerHTML = `
    <div class="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 border border-white/10" style="background:#1a1a1a">⚖️</div>
    <div style="background:#1a1a1a;border:1px solid rgba(255,255,255,.06);padding:.75rem 1rem;border-radius:18px 18px 18px 4px">
      <div style="display:flex;gap:5px;align-items:center;height:18px">
        <span style="width:7px;height:7px;background:#c9a84c;border-radius:50%;display:inline-block;animation:dotBounce 1.2s infinite"></span>
        <span style="width:7px;height:7px;background:#c9a84c;border-radius:50%;display:inline-block;animation:dotBounce 1.2s .2s infinite"></span>
        <span style="width:7px;height:7px;background:#c9a84c;border-radius:50%;display:inline-block;animation:dotBounce 1.2s .4s infinite"></span>
      </div>
    </div>
  `;

  chatBox.appendChild(wrapper);
  chatBox.scrollTop = chatBox.scrollHeight;
  return wrapper;
}

function setLoading(on) {
  sendBtn.disabled = on;
  sendLabel.classList.toggle('hidden', on);
  sendSpinner.classList.toggle('hidden', !on);
}

function askQuestion(q) {
  input.value = q;
  sendQuestion();
}
