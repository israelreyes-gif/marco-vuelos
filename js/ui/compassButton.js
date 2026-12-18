// Botón de brújula sobre la esquina del radar, con aguja que señala el norte.
const NEEDLE =
  '<svg viewBox="0 0 24 24" width="22" height="22"><g id="needle">' +
  '<path d="M12 3l3.5 9h-7z" fill="#ff5c5c"/><path d="M12 21l-3.5-9h7z" fill="#8fa3c4"/>' +
  '</g><circle cx="12" cy="12" r="1.6" style="fill:var(--card)"/></svg>';

export function createCompassButton(onToggle) {
  const btn = document.createElement('button');
  btn.id = 'compassBtn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Brújula');
  btn.innerHTML = NEEDLE;
  const msg = document.createElement('div');
  msg.id = 'compassMsg';
  msg.hidden = true;
  document.body.append(btn, msg);
  const needle = btn.querySelector('#needle');
  let msgTimer = null;
  let busy = false;

  function flash(text) {
    msg.textContent = text;
    msg.hidden = false;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => { msg.hidden = true; }, 4000);
  }

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const r = await onToggle();
    btn.classList.toggle('on', r.on);
    if (r.msg) flash(r.msg);
    busy = false;
  });

  return {
    place(rect) {
      btn.style.left = rect.left + 8 + 'px';
      btn.style.top = rect.top + 8 + 'px';
      msg.style.left = rect.left + 54 + 'px';
      msg.style.top = rect.top + 14 + 'px';
    },
    update(facingDeg) {
      needle.setAttribute('transform', `rotate(${-facingDeg} 12 12)`);
    }
  };
}
