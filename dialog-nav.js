// A modal makes the page header inert. Keep the same link in its scroll area.
for (const dialog of document.querySelectorAll('dialog')) {
  const body = dialog.querySelector('.modal-body, .sheet-body') || dialog;
  const strip = document.createElement('div');
  strip.className = 'lobby-strip';
  // Opening a dialog should never make Enter navigate away from the game.
  strip.tabIndex = -1;
  strip.autofocus = window.self === window.top;
  strip.append(document.querySelector('header .lobby-link').cloneNode(true));
  const close = body.querySelector('.close')?.closest('form');
  if (close) strip.append(close);
  body.prepend(strip);
}
