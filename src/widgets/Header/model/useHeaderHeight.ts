import { useEffect, type RefObject } from "react";

/**
 * Держит в CSS-переменной `--header-height` настоящую высоту шапки.
 *
 * Шапка липкая, и её высота не постоянна: меню переносится на вторую строку,
 * на узком экране список сворачивается в кнопку, подпись под логотипом может
 * лечь в две строки. Любое вписанное руками число рано или поздно разойдётся
 * с действительностью — и заголовок раздела при переходе по якорю либо уедет
 * под шапку, либо повиснет слишком низко.
 *
 * ResizeObserver, а не замер при загрузке: высота меняется и после, когда
 * подгрузились шрифты или повернули телефон.
 */
export function useHeaderHeight(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = ref.current;
    const nav = header?.querySelector<HTMLElement>(".nav-row");
    const brand = header?.querySelector<HTMLElement>(".brand-bar");
    if (!header || !nav || !brand) return;

    const apply = () => {
      const navHeight = nav.offsetHeight;
      const headerHeight = navHeight + brand.offsetHeight;
      document.documentElement.style.setProperty("--nav-height", `${navHeight}px`);
      document.documentElement.style.setProperty("--header-height", `${headerHeight}px`);
    };

    apply();

    const observer = new ResizeObserver(apply);
    observer.observe(nav);
    observer.observe(brand);
    return () => observer.disconnect();
  }, [ref]);
}
