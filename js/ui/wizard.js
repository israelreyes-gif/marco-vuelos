// Asistente «Siguiente, siguiente…»: la primera vez que se abre la app (con bienvenida y sin poder salir)
// y desde el engranaje (sin bienvenida, con «‹ Volver» para descartar). Nada se aplica hasta el último botón.
import { openPage } from './page.js';
import { wizardPlan, nextLabel, stepCounter } from '../logic/wizardPlan.js';
import { buildSteps } from './wizardSteps.js';
import { applyChoices } from './wizardSave.js';
import { playIntro } from './wizardIntro.js';

export function openWizard({ firstRun, onSave }) {
  const ids = wizardPlan(firstRun);
  const { steps, values } = buildSteps(ids, firstRun);
  const page = openPage({ id: 'settings', title: steps[0].title, locked: firstRun });
  page.wrap.classList.add('wizard');

  const dots = document.createElement('div');
  dots.className = 'dots';
  dots.setAttribute('aria-hidden', 'true');
  steps.forEach(() => dots.append(document.createElement('i')));
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML =
    '<button type="button" class="ghost cancel prev">Atrás</button>' +
    '<button type="button" class="primary next"></button>';
  page.foot.append(dots, row);
  page.showFoot();
  const prev = row.querySelector('.prev');
  const next = row.querySelector('.next');

  let i = 0;
  function render(focus) {
    const step = steps[i];
    const no = document.createElement('p');
    no.className = 'stepNo';
    no.textContent = stepCounter(i, steps.length);
    page.body.replaceChildren(no, ...step.nodes);
    page.body.scrollTop = 0;
    page.setTitle(step.title, focus);
    dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i));
    prev.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.textContent = nextLabel(firstRun, i === steps.length - 1);
  }

  prev.addEventListener('click', () => { if (i > 0) { i -= 1; render(true); } });
  next.addEventListener('click', () => {
    if (i < steps.length - 1) { i += 1; render(true); return; }
    page.unlock();
    applyChoices(values(), onSave);
    page.close();
  });
  if (firstRun) {
    // Primero la entrada animada (sin cabecera ni botones); al acabar, paso 1.
    page.wrap.classList.add('intro');
    playIntro(page.body, () => { page.wrap.classList.remove('intro'); render(true); });
  } else {
    render(false);
  }
  return page;
}
