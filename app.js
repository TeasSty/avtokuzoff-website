/* Local-only enhancements: compare the demo frames and copy the VK message. */
(() => {
  'use strict';

  function enhanceCompare(compare) {
    const controls = compare.querySelector('[data-compare-controls]');
    const range = controls?.querySelector('input[type="range"][data-compare-range]');
    const presets = controls?.querySelectorAll('button[data-compare-set]');
    if (!range || !presets?.length) return;

    function syncCompare() {
      const before = range.valueAsNumber;
      const after = 100 - before;

      compare.style.setProperty('--compare-position', before + '%');
      compare.dataset.compareState = before === 100 ? 'before' : before === 0 ? 'after' : 'mixed';
      range.setAttribute('aria-valuetext', before === 100 ? 'Кадр до ремонта' : before === 0
        ? 'Кадр после ремонта' : 'До: ' + before + '%, после: ' + after + '%');

      for (const preset of presets) {
        const presetValue = Number(preset.dataset.compareSet);
        const pressed = presetValue === 0 || presetValue === 100
          ? presetValue === before : before > 0 && before < 100;
        preset.setAttribute('aria-pressed', String(pressed));
      }
    }

    range.addEventListener('input', syncCompare);
    range.addEventListener('change', syncCompare);
    for (const preset of presets) {
      preset.addEventListener('click', () => {
        range.value = preset.dataset.compareSet;
        syncCompare();
      });
    }
    const visual = compare.querySelector('.compare-visual');
    if (visual && 'PointerEvent' in window) {
      let gesture = null;

      function seek(clientX) {
        const { left, width } = visual.getBoundingClientRect();
        if (width <= 0) return;
        range.value = Math.max(0, Math.min(100, Math.round((clientX - left) / width * 100)));
        syncCompare();
      }

      visual.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary) {
          if (gesture && event.pointerType === 'touch') gesture.intent = 'scroll';
          return;
        }
        if (event.button !== 0 || gesture) return;
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
          intent: event.pointerType === 'mouse' ? 'compare' : 'pending' };
        visual.setPointerCapture(event.pointerId);
        if (gesture.intent === 'compare') seek(event.clientX);
      });

      visual.addEventListener('pointermove', (event) => {
        if (event.pointerId !== gesture?.id) return;
        if (gesture.intent === 'pending') {
          const dx = Math.abs(event.clientX - gesture.x);
          const dy = Math.abs(event.clientY - gesture.y);
          // Lock the first clear direction: a page scroll must not become a comparison.
          if (Math.max(dx, dy) >= 6) gesture.intent = dx > dy ? 'compare' : 'scroll';
        }
        if (gesture.intent === 'compare') seek(event.clientX);
      });

      visual.addEventListener('pointerup', (event) => {
        if (event.pointerId !== gesture?.id) return;
        const isTap = gesture.intent === 'pending' && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6;
        if (gesture.intent === 'compare' || isTap) seek(event.clientX);
        gesture = null;
      });

      function clearGesture(event) {
        if (event.pointerId === gesture?.id) gesture = null;
      }

      visual.addEventListener('pointercancel', clearGesture);
      visual.addEventListener('lostpointercapture', clearGesture);
      visual.addEventListener('dragstart', (event) => event.preventDefault());
    }

    syncCompare();
    compare.setAttribute('data-compare-ready', '');
    controls.hidden = false;
  }

  function enhanceCopy(copyArea) {
    const button = copyArea.querySelector('[data-copy-estimate]');
    const status = copyArea.querySelector('[data-copy-status]');
    const template = document.querySelector('[data-estimate-template]');
    if (!button || !status || !template) return;

    let lastAttempt = 0;

    function showManualCopy() {
      const details = template.closest('details');
      if (details) details.open = true;

      template.setAttribute('tabindex', '-1');
      template.focus();

      const selection = window.getSelection();
      if (selection) {
        const toCopy = document.createRange();
        toCopy.selectNodeContents(template);
        selection.removeAllRanges();
        selection.addRange(toCopy);
      }

      status.textContent = selection
        ? 'Скопируйте выделенный текст через меню или клавишами Ctrl+C (⌘C на Mac).'
        : 'Нажмите и удерживайте текст примера, чтобы выделить и скопировать его.';
    }

    button.addEventListener('click', async () => {
      const attempt = ++lastAttempt;
      status.textContent = '';
      const message = template.textContent.replace(/\s+/gu, ' ').trim();

      try {
        await navigator.clipboard.writeText(message);
        if (attempt === lastAttempt) {
          status.textContent = 'Текст скопирован. Вставьте его в VK и прикрепите фото.';
        }
      } catch {
        if (attempt === lastAttempt) showManualCopy();
      }
    });

    copyArea.hidden = false;
  }

  for (const compare of document.querySelectorAll('[data-compare]')) enhanceCompare(compare);
  for (const copyArea of document.querySelectorAll('[data-estimate-copy]')) enhanceCopy(copyArea);
})();
