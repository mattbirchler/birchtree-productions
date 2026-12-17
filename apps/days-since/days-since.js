// Use local calendar dates for the demo. Nothing is saved.
document.querySelector('.ds-invite').hidden = false;
for (const card of document.querySelectorAll('.ds-card')) {
    const button = card.querySelector('button');
    const name = card.querySelector('h3').textContent;
    const count = card.querySelector('p');
    const original = [...count.childNodes];
    const last = new Date();
    last.setDate(last.getDate() - Number(count.querySelector('strong').textContent));

    const since = document.createElement('small');
    since.textContent = 'Since ' + last.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const today = document.createElement('strong');
    today.className = 'ds-today';
    today.textContent = 'Today';
    const confirmation = document.createElement('small');
    confirmation.textContent = 'Just logged';

    function showLogged(logged) {
        if (logged) count.replaceChildren(today, confirmation);
        else count.replaceChildren(...original, since);
        button.textContent = logged ? 'Undo' : '+1';
        button.setAttribute('aria-label', button.textContent + ' for ' + name);
    }

    button.hidden = false;
    showLogged(false);
    button.addEventListener('click', () => showLogged(!count.contains(today)));
}
