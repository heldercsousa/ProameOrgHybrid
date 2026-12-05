// Inscrição tab of the project editor (ProjectSignupForm.razor). Task 3 grows this into the full form builder.

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Renders the signup settings of `draft.signup` into `container`; calls `onDirty()` after every change. */
export function renderInscricaoTab(container, draft, onDirty) {
  const s = draft.signup;

  function draw() {
    // <!-- MudSwitch T="bool" @bind-Value="Signup.Open" Color.Primary Label="Receber inscrições" -->
    const sw = el('button', 'switch');
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', String(!!s.open));
    const track = el('span', 'track');
    track.setAttribute('aria-checked', String(!!s.open));
    track.setAttribute('aria-hidden', 'true');
    sw.append(track, el('span', '', 'Receber inscrições'));
    sw.addEventListener('click', () => { s.open = !s.open; onDirty(); draw(); container.querySelector('[role=switch]').focus(); });

    const hint = el('p', 'muted', s.open
      ? 'O botão Inscrever-se aparece na página do projeto.'
      : 'O projeto aparece no site sem o botão de inscrição.');

    // Placeholder for the question list (Task 3); focus target for the "questions" publish error.
    const q = el('div', 'qlist');
    q.id = 'f-questions';
    q.tabIndex = -1;
    q.append(el('p', 'muted', s.questions.length
      ? `${s.questions.length} ${s.questions.length === 1 ? 'pergunta' : 'perguntas'} no formulário.`
      : 'Nenhuma pergunta ainda.'));

    container.replaceChildren(sw, hint, q);
  }
  draw();
}
