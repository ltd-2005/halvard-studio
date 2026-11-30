export interface Page {
  title: string;
  description?: string;
  /** Label shown on the transition panel. */
  label: string;
  render(): string;
  /** Runs inside a gsap.context, so tweens and ScrollTriggers created here are reverted on leave. Return extra cleanup if needed. */
  mount?(root: HTMLElement): void | (() => void);
  /** Entrance timeline for the page's hero, started by the router at the right point of the transition. */
  intro?(root: HTMLElement): gsap.core.Timeline | void;
}
