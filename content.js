/*
 * Редактируемые данные неофициальной концепции Avtokuzoff.
 * Личные сообщения открываются вне сайта. Не вставляйте сюда переписку,
 * согласия, заявки, номера автомобилей или непубличные материалы.
 */
(() => {
  'use strict';
  const workshop = {
    address: 'Колпино, Межевая ул., 3/6',
    phone: '+7 (981) 930-00-40',
    phoneAlt: '+7 (911) 994-08-08',
    master: 'Павел',
    links: {
      vk: 'https://vk.me/avtokuzoff',
      community: 'https://vk.ru/avtokuzoff',
      phone: 'tel:+79819300040',
      phoneAlt: 'tel:+79119940808',
      map: 'https://yandex.ru/maps/?text=' + encodeURIComponent('Колпино, Межевая улица, 3/6')
    },
    services: {
      passenger: ['Кузовной ремонт после ДТП', 'Устранение сколов, царапин и вмятин', 'Локальная и полная окраска', 'Подбор цвета по коду или образцу'],
      commercial: ['Ремонт коммерческого и грузового транспорта до 5 т', 'Кузовные и малярные работы', 'Предварительная оценка по фотографиям']
    },
    // Заполняйте после согласования прав; пример объекта и правила — в README.md.
    portfolio: []
  };

  function populate() {
    document.querySelectorAll('a[data-contact]').forEach(a => {
      const key = a.dataset.contact;
      if (Object.hasOwn(workshop.links, key)) a.href = workshop.links[key];
    });
    document.querySelectorAll('[data-text]').forEach(n => {
      const key = n.dataset.text;
      if (Object.hasOwn(workshop, key) && typeof workshop[key] === 'string') n.textContent = workshop[key];
    });
    for (const list of document.querySelectorAll('ul[data-services],ol[data-services]')) {
      const rows = workshop.services[list.dataset.services];
      if (!Array.isArray(rows)) continue;
      list.replaceChildren(...rows.map(text => {
        const li = document.createElement('li');
        li.textContent = text; return li;
      }));
    }
    const mount = document.querySelector('[data-portfolio]');
    if (!mount) return;
    const cases = workshop.portfolio.filter(c =>
      c?.publish === true && c?.rightsCleared === true && c?.workVerified === true &&
      typeof c.title === 'string' && c.title.trim() && typeof c.alt === 'string' && c.alt.trim() &&
      typeof c.image === 'string' && /^\.\/assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|avif|png|jpe?g)$/.test(c.image)
    );
    mount.replaceChildren(...cases.map(c => {
      const f = document.createElement('figure'), img = document.createElement('img'), cap = document.createElement('figcaption');
      img.alt = c.alt; img.src = c.image; img.loading = 'lazy'; img.decoding = 'async';
      img.style.cssText = 'display:block;width:100%;height:auto;';
      if (Number.isSafeInteger(c.width) && c.width > 0) img.width = c.width;
      if (Number.isSafeInteger(c.height) && c.height > 0) img.height = c.height;
      cap.textContent = [c.title, c.credit].filter(Boolean).join(' · ');
      f.append(img, cap); return f;
    }));
    mount.hidden = cases.length === 0;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', populate, {once:true});
  else populate();
})();
