(() => {
  'use strict';

  const STORAGE_KEY = 'ask-shiban:conversation:v1';
  const MAX_MESSAGES = 80;
  const MAX_CONTEXT_MESSAGES = 12;
  const MAX_CONTEXT_CHARS = 12000;
  const MAX_USER_MESSAGE_CHARS = 1200;
  const MAX_ASSISTANT_MESSAGE_CHARS = 4000;
  const WELCOME_MESSAGE = "Hello! Welcome to my portfolio. I'm Shiban's AI portfolio assistant. Ask me about his projects, technical skills, education and development journey.";
  const FRIENDLY_ERROR = "I couldn't get a response just now. Please try again shortly, or use the contact links on this page.";
  const PHASE_ONE_PLACEHOLDER_PREFIX = 'Phase 1 demo placeholder:';
  const SUGGESTED_QUESTIONS = [
    'Who is Shiban Hafiz?',
    'Tell me about his projects.',
    'What technologies does he use?',
    'What is his educational background?',
    'How can I contact him?'
  ];

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const appendInlineMarkdown = (parent, text) => {
    let index = 0;
    let buffer = '';
    const flushText = () => {
      if (!buffer) return;
      parent.append(document.createTextNode(buffer));
      buffer = '';
    };

    while (index < text.length) {
      if (text[index] === '\n') {
        flushText();
        parent.append(document.createElement('br'));
        index += 1;
        continue;
      }

      if (text[index] === '`') {
        const end = text.indexOf('`', index + 1);
        if (end > index + 1 && !text.slice(index + 1, end).includes('\n')) {
          flushText();
          const code = document.createElement('code');
          code.textContent = text.slice(index + 1, end);
          parent.append(code);
          index = end + 1;
          continue;
        }
      }

      const marker = text.startsWith('**', index) ? '**'
        : text.startsWith('__', index) ? '__' : '';
      if (marker) {
        const end = text.indexOf(marker, index + marker.length);
        if (end > index + marker.length && !text.slice(index + marker.length, end).includes('\n')) {
          flushText();
          const strong = document.createElement('strong');
          appendInlineMarkdown(strong, text.slice(index + marker.length, end));
          parent.append(strong);
          index = end + marker.length;
          continue;
        }
      }

      buffer += text[index];
      index += 1;
    }

    flushText();
  };

  const getListItem = (line) => {
    const unordered = line.match(/^ {0,3}[-*+]\s+(.+)$/);
    if (unordered) return { type: 'ul', text: unordered[1] };
    const ordered = line.match(/^ {0,3}(\d+)[.)]\s+(.+)$/);
    if (ordered) return { type: 'ol', start: Number(ordered[1]), text: ordered[2] };
    return null;
  };

  const appendMarkdown = (container, markdown) => {
    const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
    let index = 0;

    while (index < lines.length) {
      if (!lines[index].trim()) {
        index += 1;
        continue;
      }

      const heading = lines[index].match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        const element = document.createElement(`h${2 + heading[1].length}`);
        appendInlineMarkdown(element, heading[2]);
        container.append(element);
        index += 1;
        continue;
      }

      const firstItem = getListItem(lines[index]);
      if (firstItem) {
        const list = document.createElement(firstItem.type);
        if (firstItem.type === 'ol' && firstItem.start !== 1) list.setAttribute('start', String(firstItem.start));
        while (index < lines.length) {
          const item = getListItem(lines[index]);
          if (!item || item.type !== firstItem.type) break;
          const listItem = document.createElement('li');
          appendInlineMarkdown(listItem, item.text);
          list.append(listItem);
          index += 1;
        }
        container.append(list);
        continue;
      }

      const paragraphLines = [];
      while (index < lines.length && lines[index].trim()
        && !lines[index].match(/^(#{1,3})\s+/) && !getListItem(lines[index])) {
        paragraphLines.push(lines[index].trim());
        index += 1;
      }
      const paragraph = document.createElement('p');
      appendInlineMarkdown(paragraph, paragraphLines.join('\n'));
      container.append(paragraph);
    }
  };

  const makeIcon = (paths) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'ask-shiban-icon');
    paths.forEach((pathData) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathData);
      svg.append(path);
    });
    return svg;
  };

  const makeControl = (label, className, paths, visibleText) => {
    const button = make('button', className);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.append(makeIcon(paths));
    if (visibleText) button.append(make('span', 'ask-shiban-control-text', visibleText));
    return button;
  };

  const restoreMessages = () => {
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      if (!stored) return [{ role: 'assistant', text: WELCOME_MESSAGE }];

      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [{ role: 'assistant', text: WELCOME_MESSAGE }];
      const valid = parsed
        .filter((message) => message
          && (message.role === 'assistant' || message.role === 'user')
          && typeof message.text === 'string')
        .map((message) => ({
          role: message.role,
          text: message.text.slice(0, message.role === 'user'
            ? MAX_USER_MESSAGE_CHARS
            : MAX_ASSISTANT_MESSAGE_CHARS)
        }))
        .slice(-MAX_MESSAGES);

      if (valid.length === 0) return [{ role: 'assistant', text: WELCOME_MESSAGE }];
      if (valid[0]?.role === 'assistant' && valid[0]?.text === WELCOME_MESSAGE) return valid;
      return [{ role: 'assistant', text: WELCOME_MESSAGE }, ...valid.slice(-(MAX_MESSAGES - 1))];
    } catch {
      return [{ role: 'assistant', text: WELCOME_MESSAGE }];
    }
  };

  const root = make('div', 'ask-shiban-root');
  root.id = 'ask-shiban';

  const launcher = make('button', 'ask-shiban-launcher');
  launcher.type = 'button';
  launcher.setAttribute('aria-label', 'Open Ask Shiban chat');
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'ask-shiban-panel');
  launcher.append(
    makeIcon(['M20.25 11.5a8.25 8.25 0 0 1-8.25 8.25 8.16 8.16 0 0 1-3.72-.89L3.75 20l1.14-4.02A8.2 8.2 0 0 1 3.75 11.5a8.25 8.25 0 1 1 16.5 0Z']),
    make('span', 'ask-shiban-launcher-label', 'Ask Shiban')
  );

  const panel = make('section', 'ask-shiban-panel');
  panel.id = 'ask-shiban-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'ask-shiban-title');
  panel.setAttribute('aria-describedby', 'ask-shiban-subtitle');

  const header = make('header', 'ask-shiban-header');
  const headerCopy = make('div', 'ask-shiban-header-copy');
  const title = make('h2', 'ask-shiban-title', 'Ask Shiban');
  title.id = 'ask-shiban-title';
  const subtitle = make('p', 'ask-shiban-subtitle', 'AI Portfolio Assistant');
  subtitle.id = 'ask-shiban-subtitle';
  headerCopy.append(title, subtitle, make('p', 'ask-shiban-phase-note', 'Portfolio-only · grounded in listed details'));

  const controls = make('div', 'ask-shiban-controls');
  const clearButton = makeControl('Clear conversation', 'ask-shiban-clear', [
    'M4 7h16', 'M10 11v6', 'M14 11v6', 'M5 7l1 13h12l1-13', 'M9 7V4h6v3'
  ], 'Clear');
  const minimizeButton = makeControl('Minimize chat', 'ask-shiban-minimize', ['M5 12h14']);
  minimizeButton.setAttribute('aria-expanded', 'true');
  const closeButton = makeControl('Close chat', 'ask-shiban-icon-button ask-shiban-close', ['M6 6l12 12', 'M18 6 6 18']);
  controls.append(clearButton, minimizeButton, closeButton);
  header.append(headerCopy, controls);

  const body = make('div', 'ask-shiban-body');
  const messageLog = make('div', 'ask-shiban-log');
  messageLog.setAttribute('role', 'log');
  messageLog.setAttribute('aria-label', 'Conversation');
  messageLog.setAttribute('aria-live', 'polite');
  messageLog.setAttribute('aria-relevant', 'additions text');

  const suggestionGroup = make('section', 'ask-shiban-suggestions');
  const suggestionHeading = make('h3', 'ask-shiban-suggestions-title', 'Suggested questions');
  const suggestionList = make('div', 'ask-shiban-suggestion-list');
  suggestionGroup.append(suggestionHeading, suggestionList);

  const typing = make('div', 'ask-shiban-typing');
  typing.hidden = true;
  typing.setAttribute('role', 'status');
  typing.setAttribute('aria-live', 'polite');
  const typingDots = make('span', 'ask-shiban-typing-dots');
  typingDots.setAttribute('aria-hidden', 'true');
  typingDots.append(make('i'), make('i'), make('i'));
  typing.append(typingDots, make('span', '', 'Thinking about the portfolio…'));

  const form = make('form', 'ask-shiban-form');
  form.noValidate = true;
  const inputLabel = make('label', 'ask-shiban-sr-only', 'Your message');
  inputLabel.htmlFor = 'ask-shiban-input';
  const composer = make('div', 'ask-shiban-composer');
  const textarea = make('textarea', 'ask-shiban-input');
  textarea.id = 'ask-shiban-input';
  textarea.name = 'message';
  textarea.rows = 1;
  textarea.maxLength = MAX_USER_MESSAGE_CHARS;
  textarea.placeholder = 'Ask about Shiban…';
  textarea.setAttribute('aria-describedby', 'ask-shiban-hint');
  textarea.autocomplete = 'off';
  textarea.spellcheck = true;
  const sendButton = make('button', 'ask-shiban-send');
  sendButton.type = 'submit';
  sendButton.setAttribute('aria-label', 'Send message');
  sendButton.append(make('span', 'ask-shiban-send-label', 'Send'), makeIcon(['M5 12h14', 'm13 6 6 6-6 6']));
  composer.append(textarea, sendButton);
  const hint = make('p', 'ask-shiban-hint', 'Enter to send · Shift+Enter for a new line');
  hint.id = 'ask-shiban-hint';
  form.append(inputLabel, composer, hint);

  const sessionNote = make('p', 'ask-shiban-session-note', 'Conversation stays in this tab for this session.');
  const announcement = make('p', 'ask-shiban-sr-only');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', 'polite');
  body.append(messageLog, suggestionGroup, typing, form, sessionNote, announcement);
  panel.append(header, body);
  root.append(launcher, panel);
  document.body.append(root);

  const messages = restoreMessages();
  let minimized = false;
  let closeTimer = 0;
  let activeRequest = null;

  const saveMessages = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Session storage can be disabled or full; the in-memory conversation still works.
    }
  };

  const scrollToLatest = () => {
    window.requestAnimationFrame(() => {
      messageLog.scrollTop = messageLog.scrollHeight;
    });
  };

  const renderMessage = ({ role, text }) => {
    const bubble = make('article', `ask-shiban-message ask-shiban-message-${role}`);
    bubble.append(make('span', 'ask-shiban-message-sender', role === 'user' ? 'You' : 'Ask Shiban'));
    const messageText = make('div', 'ask-shiban-message-text');
    if (role === 'assistant') appendMarkdown(messageText, text);
    else messageText.textContent = text;
    bubble.append(messageText);
    messageLog.append(bubble);
  };

  const renderMessages = () => {
    messageLog.replaceChildren();
    messages.forEach(renderMessage);
    suggestionGroup.hidden = messages.some((message) => message.role === 'user');
    scrollToLatest();
  };

  const appendMessage = (role, text) => {
    messages.push({ role, text });
    while (messages.length > MAX_MESSAGES) {
      const welcomeIndex = messages[0]?.role === 'assistant' && messages[0]?.text === WELCOME_MESSAGE ? 1 : 0;
      messages.splice(welcomeIndex, 1);
    }
    renderMessage({ role, text });
    suggestionGroup.hidden = messages.some((message) => message.role === 'user');
    saveMessages();
    scrollToLatest();
  };

  const buildRequestMessages = () => {
    const conversation = messages.filter((message) =>
      (message.role === 'user' || message.role === 'assistant')
      && message.text !== WELCOME_MESSAGE
      && !message.text.startsWith(PHASE_ONE_PLACEHOLDER_PREFIX));
    const recent = [];
    let totalChars = 0;

    for (let index = conversation.length - 1; index >= 0; index -= 1) {
      if (recent.length >= MAX_CONTEXT_MESSAGES) break;
      const message = conversation[index];
      const textLimit = message.role === 'user' ? MAX_USER_MESSAGE_CHARS : MAX_ASSISTANT_MESSAGE_CHARS;
      const content = message.text.slice(0, textLimit);
      if (totalChars + content.length > MAX_CONTEXT_CHARS) break;
      recent.push({ role: message.role, content });
      totalChars += content.length;
    }

    return recent.reverse();
  };

  const resizeComposer = () => {
    textarea.style.height = 'auto';
    const maxHeight = 116;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
  };

  const setMinimized = (value) => {
    minimized = value;
    panel.classList.toggle('is-minimized', minimized);
    body.hidden = minimized;
    minimizeButton.setAttribute('aria-label', minimized ? 'Restore chat' : 'Minimize chat');
    minimizeButton.title = minimized ? 'Restore chat' : 'Minimize chat';
    minimizeButton.setAttribute('aria-expanded', String(!minimized));
    minimizeButton.replaceChildren(makeIcon(minimized
      ? ['M5 12h14', 'M12 5v14']
      : ['M5 12h14']));
    if (!minimized) textarea.focus({ preventScroll: true });
  };

  const openChat = () => {
    window.clearTimeout(closeTimer);
    closeTimer = 0;
    panel.hidden = false;
    panel.classList.remove('is-closing');
    setMinimized(false);
    launcher.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(() => panel.classList.add('is-open'));
    window.requestAnimationFrame(() => textarea.focus({ preventScroll: true }));
  };

  const closeChat = (restoreFocus = true) => {
    if (panel.hidden) return;
    window.clearTimeout(closeTimer);
    panel.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    if (restoreFocus) launcher.focus({ preventScroll: true });
    closeTimer = window.setTimeout(() => {
      panel.hidden = true;
      closeTimer = 0;
    }, 220);
  };

  const sendMessage = async () => {
    if (activeRequest) return;
    const text = textarea.value.replace(/\r\n?/g, '\n').trim();
    if (!text) {
      announcement.textContent = 'Type a message before sending.';
      textarea.focus({ preventScroll: true });
      return;
    }
    if (text.length > MAX_USER_MESSAGE_CHARS) {
      announcement.textContent = 'Messages are limited to 1,200 characters.';
      textarea.focus({ preventScroll: true });
      return;
    }

    announcement.textContent = '';
    appendMessage('user', text);
    textarea.value = '';
    resizeComposer();

    const request = { controller: new AbortController() };
    activeRequest = request;
    sendButton.disabled = true;
    typing.hidden = false;
    announcement.textContent = 'Message sent. Waiting for a reply.';

    try {
      const response = await window.fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: buildRequestMessages() }),
        signal: request.controller.signal
      });
      const payload = await response.json();
      if (activeRequest !== request) return;
      if (!response.ok || typeof payload?.reply !== 'string' || !payload.reply.trim()) {
        throw new Error('chat_unavailable');
      }
      appendMessage('assistant', payload.reply.trim().slice(0, MAX_ASSISTANT_MESSAGE_CHARS));
      announcement.textContent = 'Reply received.';
    } catch {
      if (activeRequest !== request) return;
      appendMessage('assistant', FRIENDLY_ERROR);
      announcement.textContent = 'The assistant could not reply. Please try again shortly.';
    } finally {
      if (activeRequest === request) {
        activeRequest = null;
        typing.hidden = true;
        sendButton.disabled = false;
      }
    }
  };

  launcher.addEventListener('click', () => {
    if (panel.hidden || closeTimer) {
      openChat();
    } else if (minimized) {
      setMinimized(false);
    } else {
      closeChat(false);
    }
  });

  closeButton.addEventListener('click', () => closeChat());
  minimizeButton.addEventListener('click', () => setMinimized(!minimized));
  clearButton.addEventListener('click', () => {
    if (activeRequest) activeRequest.controller.abort();
    activeRequest = null;
    sendButton.disabled = false;
    typing.hidden = true;
    messages.splice(0, messages.length, { role: 'assistant', text: WELCOME_MESSAGE });
    textarea.value = '';
    resizeComposer();
    announcement.textContent = 'Conversation cleared.';
    renderMessages();
    saveMessages();
  });

  SUGGESTED_QUESTIONS.forEach((question) => {
    const button = make('button', 'ask-shiban-suggestion', question);
    button.type = 'button';
    button.addEventListener('click', () => {
      textarea.value = question;
      resizeComposer();
      textarea.focus({ preventScroll: true });
    });
    suggestionList.append(button);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void sendMessage();
  });

  textarea.addEventListener('input', resizeComposer);
  textarea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closeChat();
  });

  renderMessages();
})();
