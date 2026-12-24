const menu = document.querySelector('.mobile');
document.addEventListener('click', event => {
  if (!menu.querySelector('summary').contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

// All links still lead to a usable contact method without JS or native dialogs.
const bookingDialog = document.getElementById('reserver');
if (typeof bookingDialog.showModal === 'function') {
  const form = document.getElementById('booking');
  const duration = form.elements.namedItem('duration');
  const availability = document.getElementById('availability');
  const whatsapp = document.querySelector('footer [data-book]').href;

  function openBooking(minutes) {
    if (minutes) duration.value = minutes;
    menu.open = false;
    bookingDialog.showModal();
    bookingDialog.scrollTop = 0;
  }

  for (const link of document.querySelectorAll('[data-book]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      openBooking(link.dataset.book);
    });
  }

  bookingDialog.querySelector('.close').addEventListener('click', () => bookingDialog.close());
  bookingDialog.addEventListener('click', event => {
    if (event.target === bookingDialog) bookingDialog.close();
  });

  // A shareable entry point for a profile or story, without adding form data to this site's URL.
  function followBookingLink() {
    if (location.hash === '#reserver' && !bookingDialog.open) openBooking();
  }
  window.addEventListener('hashchange', followBookingLink);
  bookingDialog.addEventListener('close', () => {
    if (location.hash === '#reserver') history.replaceState(null, '', location.pathname + location.search);
  });
  followBookingLink();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const times = availability.value.trim();
    const message = 'Bonjour Raphaël, j’aimerais réserver un massage de ' + duration.value +
      ' min à La Petite Maison. ' + (times
        ? 'Je suis disponible ' + times.replace(/[.,!?]+$/, '') + '. Auriez-vous un créneau ?'
        : 'Quel créneau pourriez-vous me proposer ?');
    const destination = new URL(whatsapp);
    destination.searchParams.set('text', message);
    location.assign(destination.href);
  });
}

// Hide the mobile action bar once the contact panel offers the same actions.
if ('IntersectionObserver' in window) {
  const dock = document.querySelector('.dock');
  const footer = document.getElementById('contact');
  document.body.classList.add('has-booking');
  const observer = new IntersectionObserver(([entry]) => {
    dock.hidden = entry.isIntersecting;
  }, {rootMargin: '0px 0px -90px 0px'});
  observer.observe(footer);
}
