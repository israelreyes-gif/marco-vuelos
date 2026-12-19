// Botón de la ficha: «Seguir este vuelo» / «Dejar de seguir». Sin texto, se esconde.
export function createFollowButton(onClick) {
  const btn = document.getElementById('followBtn');
  let last;
  btn.addEventListener('click', onClick);
  return {
    set(label) {
      if (label === last) return;
      last = label;
      btn.hidden = !label;
      if (label) btn.textContent = label;
    }
  };
}
