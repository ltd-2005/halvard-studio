import arrowRight from '@phosphor-icons/core/assets/light/arrow-right-light.svg?raw';
import arrowUpRight from '@phosphor-icons/core/assets/light/arrow-up-right-light.svg?raw';
import arrowLeft from '@phosphor-icons/core/assets/light/arrow-left-light.svg?raw';
import arrowUp from '@phosphor-icons/core/assets/light/arrow-up-light.svg?raw';
import arrows from '@phosphor-icons/core/assets/light/arrows-horizontal-light.svg?raw';
import close from '@phosphor-icons/core/assets/light/x-light.svg?raw';
import plus from '@phosphor-icons/core/assets/light/plus-light.svg?raw';
import check from '@phosphor-icons/core/assets/light/check-light.svg?raw';
import instagram from '@phosphor-icons/core/assets/light/instagram-logo-light.svg?raw';
import linkedin from '@phosphor-icons/core/assets/light/linkedin-logo-light.svg?raw';

const wrap = (svg: string) => svg.replace('<svg', '<svg class="ico" aria-hidden="true" focusable="false"');
export const icon = {
  arrowRight: wrap(arrowRight), arrowUpRight: wrap(arrowUpRight), arrowLeft: wrap(arrowLeft), arrowUp: wrap(arrowUp),
  arrows: wrap(arrows), close: wrap(close), plus: wrap(plus), check: wrap(check), instagram: wrap(instagram), linkedin: wrap(linkedin),
};
