(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let entryMode = '';
  try {
    entryMode = sessionStorage.getItem('portfolio-v2-entry') || '';
    sessionStorage.removeItem('portfolio-v2-entry');
  } catch (_) {}
  if (!reducedMotion && entryMode === 'zoom') document.documentElement.classList.add('enter-zoom');
  else if (!reducedMotion) document.documentElement.classList.add('enter-page');

  document.querySelectorAll('a[data-transition]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin || target.href === window.location.href) return;
      event.preventDefault();
      const mode = link.dataset.transition === 'zoom' ? 'zoom' : 'page';
      if (reducedMotion) {
        window.location.assign(target.href);
        return;
      }
      try { sessionStorage.setItem('portfolio-v2-entry', mode); } catch (_) {}
      document.documentElement.classList.add(mode === 'zoom' ? 'is-zoom-leaving' : 'is-page-leaving');
      window.setTimeout(() => window.location.assign(target.href), mode === 'zoom' ? 270 : 190);
    });
  });

  const cards = Array.from(document.querySelectorAll('.project-card'));
  const highlightCard = (active) => cards.forEach((card) => {
    card.classList.toggle('is-highlighted', card === active);
    card.classList.toggle('is-muted', Boolean(active) && card !== active);
  });
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => highlightCard(card));
    card.addEventListener('mouseleave', () => {
      if (!card.contains(document.activeElement)) highlightCard(null);
    });
    card.addEventListener('focusin', () => highlightCard(card));
    card.addEventListener('focusout', (event) => {
      if (!card.contains(event.relatedTarget) && !card.matches(':hover')) highlightCard(null);
    });
  });

  const contactForm = document.querySelector('[data-contact-form]');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = document.querySelector('[data-contact-status]');
    if (status) status.textContent = 'El formulario está preparado visualmente; falta configurar el destino de envío.';
  });

  const assistantPanel = document.querySelector('[data-assistant-panel]');
  const assistantLauncher = document.querySelector('[data-assistant-open]');
  const assistantInput = document.querySelector('#assistant-question');
  const assistantMessages = document.querySelector('[data-assistant-messages]');
  const assistantForm = document.querySelector('[data-assistant-form]');
  const assistantClose = document.querySelector('[data-assistant-close]');

  const setAssistantOpen = (open) => {
    if (!assistantPanel || !assistantLauncher) return;
    assistantPanel.hidden = !open;
    assistantLauncher.setAttribute('aria-expanded', String(open));
    if (open) window.setTimeout(() => assistantInput?.focus(), 30);
    else assistantLauncher.focus();
  };
  const addAssistantMessage = (text, role) => {
    if (!assistantMessages) return;
    const message = document.createElement('p');
    message.className = role === 'user' ? 'assistant-message assistant-message-user' : 'assistant-message';
    message.textContent = text;
    assistantMessages.append(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  };
  const portfolioAnswer = (question) => {
    const text = question.toLowerCase();
    if (text.includes('formación') || text.includes('formacion') || text.includes('asir') || text.includes('bachillerato')) return 'La página Formación incluye Bachillerato, ASIR y Especialización en Ciberseguridad. Las fechas, los centros y los textos se completarán más adelante.';
    if (text.includes('certifica')) return 'El apartado Certificaciones está preparado con campos pendientes para el nombre, la entidad emisora y la fecha.';
    if (text.includes('proyecto')) return 'Hay tres espacios para proyectos. Sus descripciones y contenidos completos se añadirán más adelante.';
    if (text.includes('contact')) return 'La página Contacto incluye un formulario visual. Falta configurar el destino al que se enviarán los mensajes.';
    if (text.includes('perfil') || text.includes('sobre')) return 'El apartado Perfil está preparado para añadir una presentación personal.';
    return 'El portfolio está en preparación. Puedes consultar Inicio, Perfil, Proyectos, Formación, Certificaciones y Contacto.';
  };
  const answerQuestion = (question) => {
    const clean = question.trim();
    if (!clean) return;
    addAssistantMessage(clean, 'user');
    addAssistantMessage(portfolioAnswer(clean), 'assistant');
    if (assistantInput) assistantInput.value = '';
    assistantInput?.focus();
  };

  assistantLauncher?.addEventListener('click', () => setAssistantOpen(assistantPanel?.hidden ?? true));
  assistantClose?.addEventListener('click', () => setAssistantOpen(false));
  assistantForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    answerQuestion(assistantInput?.value || '');
  });
  document.querySelectorAll('[data-assistant-question]').forEach((button) => {
    button.addEventListener('click', () => answerQuestion(button.dataset.assistantQuestion || ''));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && assistantPanel && !assistantPanel.hidden) setAssistantOpen(false);
  });
})();
