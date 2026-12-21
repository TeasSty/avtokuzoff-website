/* Photo estimate: prepare text locally and let visitors send it in VK. */
(() => {
  'use strict';

  const form = document.getElementById('estimate-form');
  const draft = document.getElementById('estimate-draft');
  const copy = document.getElementById('estimate-copy');
  const status = document.getElementById('estimate-status');

  if (!form || !draft || !copy || !status) return;

  let revision = 0;
  let copyAttempt = 0;

  function fieldText(name, maxLength) {
    const field = form.elements.namedItem(name);
    return String(field?.value ?? '').replace(/\s+/gu, ' ').trim().slice(0, maxLength);
  }

  function buildDraft() {
    const vehicle = fieldText('vehicle', 64);
    const damage = fieldText('damage', 64);
    const model = fieldText('model', 80);
    const lines = [
      'Здравствуйте! Подскажите, пожалуйста, примерную стоимость кузовного ремонта по фото.',
    ];

    if (vehicle) lines.push('Тип транспорта: ' + vehicle);
    if (model) lines.push('Марка и модель: ' + model);
    if (damage) lines.push('Повреждённая деталь: ' + damage);

    const next = lines.join('\n');
    if (draft.value !== next) {
      draft.value = next;
      status.textContent = '';
      revision += 1;
    }
  }

  function showManualCopy() {
    draft.focus();
    draft.select();
    draft.setSelectionRange(0, draft.value.length);
    status.textContent = 'Автокопирование недоступно. Скопируйте выделенный текст через меню или Ctrl+C (⌘C на Mac).';
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', buildDraft);
  form.addEventListener('change', buildDraft);

  copy.addEventListener('click', async () => {
    const attempt = ++copyAttempt;
    const version = revision;
    const text = draft.value;
    status.textContent = '';

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if (attempt === copyAttempt && version === revision) {
        status.textContent = 'Текст скопирован. Вставьте его в сообщение ВКонтакте и прикрепите фото.';
      }
    } catch {
      if (attempt === copyAttempt && version === revision) showManualCopy();
    }
  });

  buildDraft();
  for (const fields of form.querySelectorAll('[data-estimate-fields]')) {
    fields.hidden = false;
  }
  copy.hidden = false;
})();
