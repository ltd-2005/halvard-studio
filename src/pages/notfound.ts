import type { Page } from '../lib/types';
import { standardReveals } from '../lib/motion';
import { icon } from '../lib/icons';

export function notFoundPage(): Page {
  return {
    title: 'Page not found | Halvard Studio',
    label: 'Not found',
    render: () => `
      <section class="nf wrap">
        <h1 class="display d-xl" data-reveal="lines" data-now>This room is not on the plan.</h1>
        <p class="lede" data-fade data-now data-delay="0.4">The page may have moved. The index lists every project we have built.</p>
        <p data-fade data-now data-delay="0.6"><a class="btn" href="/projects">Go to the index ${icon.arrowRight}</a></p>
      </section>`,
    mount: (root) => standardReveals(root),
  };
}
