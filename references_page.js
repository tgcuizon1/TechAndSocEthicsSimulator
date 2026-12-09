// Build the references page using the same registry as the evaluation engine.
(() => {
  'use strict';

  const host = document.getElementById('source-list');
  if (!host || !window.EthicsModel) return;

  window.EthicsModel.SOURCES.forEach((source) => {
    const article = document.createElement('article');
    article.className = 'source';

    const heading = document.createElement('h3');
    heading.textContent = `${source.name} — ${source.title}`;

    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = source.url;

    const description = document.createElement('p');
    description.textContent = `Role in model: ${source.note}`;

    article.append(heading, link, description);
    host.append(article);
  });
})();
