/**
 * Paragraph layouts. Two families, alternated down a page so neighbours never look alike:
 *  - wide(): a bold statement that runs across the whole screen.
 *  - edge(): a small paragraph hugging the left or right edge, with photos floating beside it at different parallax speeds.
 */
export type EdgeImg = { html: string; speed: number; cls?: string };

export function wide(html: string, attrs = 'data-slide-words') {
  return `<section class="wide-sec wrap"><p class="wide-st display" ${attrs}>${html}</p></section>`;
}

export function edge(side: 'l' | 'r', paras: string[], imgs: EdgeImg[]) {
  return `<section class="edge edge-${side} section wrap">
    <div class="edge-txt">${paras.map((p) => `<p data-fade>${p}</p>`).join('')}</div>
    <div class="edge-imgs">${imgs.map((m, i) => `<div class="edge-img ei-${i + 1} ${m.cls ?? ''}" data-parallax="${m.speed}" data-parallax-lite>${m.html}</div>`).join('')}</div>
  </section>`;
}
