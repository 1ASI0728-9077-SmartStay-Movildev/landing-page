const texts = [...document.querySelectorAll('[data-key]')];
const altTexts = [...document.querySelectorAll('[data-alt]')];
const originals = new Map([...texts, ...altTexts].map(element => [
  element, element.dataset.alt ? element.alt : element.textContent,
]));
const language = document.querySelector('#language');
let revision = 0;

async function translate(locale) {
  const current = ++revision;
  try {
    const dict = await fetch(new URL('../lang/' + locale + '.json', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Translation unavailable');
      return response.json();
    });
    if (current !== revision) return;
    document.documentElement.lang = locale;
    for (const element of texts) element.textContent = dict[element.dataset.key] ?? originals.get(element);
    for (const element of altTexts) element.alt = dict[element.dataset.alt] ?? originals.get(element);
  } catch {
    if (current === revision) language.value = document.documentElement.lang;
  }
}

language.addEventListener('change', () => translate(language.value));
