/* Данные неофициальной концепции Avtokuzoff. Не добавлять сюда заявки, фото из VK без
 * разрешения, личные данные клиентов и сами документы о согласии. */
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
      body: {
        title: 'Кузовной ремонт',
        description: 'Вмятины, повреждения после ДТП и очаги коррозии. Заранее покажите мастеру повреждённую деталь и соседние стыки.',
        image: 'assets/v2/damage.webp'
      },
      paint: {
        title: 'Локальная и полная окраска',
        description: 'Сколы, царапины и повреждённая краска. Цвет подбирают по коду или образцу, а объём окраски определяют после осмотра.',
        image: 'assets/v2/process.webp'
      },
      commercial: {
        title: 'Ремонт транспорта до 5 т',
        description: 'Кузовные и малярные работы для коммерческого и грузового транспорта. Для оценки покажите машину целиком и место повреждения.',
        image: 'assets/v2/atelier.webp'
      }
    },
    // Только реальные работы, согласованные с владельцем. Формат и три проверки в README.
    // ДЕМО сравнение расположено отдельно в index.html и никогда не попадает в этот массив.
    portfolio: []
  };

  function setText(node, value) {
    if (typeof value !== 'string') return;
    if (node.textContent.replace(/\s+/gu, ' ').trim() !== value.trim()) node.textContent = value;
  }
  const realAsset = /^\.\/assets\/work\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:webp|avif|jpe?g|png)$/;
  const nonempty = s => typeof s === 'string' && Boolean(s.trim());
  const integer = n => Number.isSafeInteger(n) && n > 0;
  const validFrame = image => image && realAsset.test(image.src) && nonempty(image.alt) &&
    integer(image.width) && integer(image.height);
  function eligible(c) {
    return c && c.publish === true && c.rightsCleared === true && c.workVerified === true &&
      nonempty(c.title) && nonempty(c.credit) && validFrame(c.before) && validFrame(c.after) &&
      c.before.src !== c.after.src;
  }

  function verifiedPair(c) {
    const article = document.createElement('article');
    const heading = document.createElement('h3');
    heading.textContent = c.title;
    article.append(heading);
    for (const [label, frame] of [['До ремонта', c.before], ['После ремонта', c.after]]) {
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.alt = frame.alt; img.width = frame.width; img.height = frame.height;
      img.loading = 'lazy'; img.decoding = 'async'; img.src = frame.src;
      const caption = document.createElement('figcaption');
      caption.textContent = label;
      figure.append(img, caption);
      article.append(figure);
    }
    const credit = document.createElement('p');
    credit.textContent = 'Фотографии: ' + c.credit;
    article.append(credit);
    return article;
  }

  function populate() {
    // Source HTML retains the same links & texts as a no-JS fallback.
    for (const a of document.querySelectorAll('a[data-contact]')) {
      const key = a.dataset.contact;
      if (Object.hasOwn(workshop.links, key)) a.href = workshop.links[key];
    }
    for (const n of document.querySelectorAll('[data-text]')) {
      const key = n.dataset.text;
      if (Object.hasOwn(workshop, key)) setText(n, workshop[key]);
    }
    for (const [attr, key] of [['data-service-title', 'title'], ['data-service-description', 'description'], ['data-service-image','image']]) {
      for (const n of document.querySelectorAll('[' + attr + ']')) {
        const id = n.getAttribute(attr);
        if (!Object.hasOwn(workshop.services, id)) continue;
        const value = workshop.services[id][key];
        if (key !== 'image') setText(n, value);
        else if (n.tagName === 'IMG' && n.getAttribute('src') !== value) n.src = value;
      }
    }
    const mount = document.querySelector('[data-real-portfolio]');
    if (!mount) return;
    const cases = workshop.portfolio.filter(eligible);
    if (!cases.length) { mount.replaceChildren(); mount.hidden = true; return; }
    const h = document.createElement('h2');
    h.textContent = 'Работы мастерской';
    mount.replaceChildren(h, ...cases.map(verifiedPair)); mount.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', populate, {once:true});
  else populate();
})();
