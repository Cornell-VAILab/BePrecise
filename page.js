// Copy-citation button and section-rail highlighting, as in ReCo/project-page/page.js.
document.getElementById('copy').onclick = async () => {
  const code = document.querySelector('#citation code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    document.getElementById('copy-status').textContent = 'Citation copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.getElementById('copy-status').textContent = 'Citation selected. Use your copy shortcut.';
  }
};

const sectionLinks = [...document.querySelectorAll('.section-nav a')];
const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
function highlightSection() {
  const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = nearBottom ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= 40);
  sectionLinks.forEach((link, index) => {
    if (index === Math.max(0, current)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
highlightSection();
