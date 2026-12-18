import { useEffect, useRef, useState } from "react";
import { PHONE_1_TEL } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { Container } from "@/shared/ui";
import { useHeaderHeight } from "../model/useHeaderHeight";

const LINKS = [
  { href: "#routine", key: "nav.routine" },
  { href: "#terms", key: "nav.terms" },
  { href: "#testimonials", key: "nav.testimonials" },
  { href: "#nutrition", key: "nav.nutrition" },
] as const;

/*
 * Шапка в столбец: меню сверху, под ним логотип с подписью — всё по центру.
 * Порядок в разметке совпадает с порядком на экране, чтобы обход
 * с клавиатуры шёл так же, как читает глаз.
 */
export const Header = () => {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [logoHidden, setLogoHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useHeaderHeight(headerRef);

  useEffect(() => {
    let previousY = window.scrollY;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - previousY;

        if (currentY <= 0) {
          setLogoHidden(false);
          previousY = currentY;
        } else if (Math.abs(delta) >= 8) {
          setLogoHidden(delta > 0);
          previousY = currentY;
        }

        frame = 0;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const nav = header?.querySelector<HTMLElement>(".nav-row");
    if (!nav) return;

    const sections = LINKS.map(({ href }) => document.querySelector<HTMLElement>(href)).filter(
      (section): section is HTMLElement => section !== null
    );
    let observer: IntersectionObserver | undefined;

    const observeSections = () => {
      observer?.disconnect();
      const navHeight = nav.getBoundingClientRect().height;
      observer = new IntersectionObserver(
        () => {
          const activationLine = Math.ceil(navHeight) + 14;
          const current = sections.find((section) => {
            const rect = section.getBoundingClientRect();
            return rect.top <= activationLine && rect.bottom > activationLine;
          });
          const previous = [...sections]
            .reverse()
            .find((section) => section.getBoundingClientRect().top <= activationLine);
          setActiveSection((current ?? previous)?.id ?? null);
        },
        { rootMargin: `-${Math.ceil(navHeight) + 14}px 0px -65% 0px` }
      );

      sections.forEach((section) => observer?.observe(section));
    };

    observeSections();
    const resizeObserver = new ResizeObserver(observeSections);
    resizeObserver.observe(nav);
    return () => {
      observer?.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  /*
   * В оригинале меню держалось на чекбоксе — с ним нельзя закрыть по Escape
   * и нельзя закрыть после перехода по ссылке. Здесь обычное состояние,
   * вид тот же: класс .open раскрывает список по max-height.
   */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header
      className={cn("site-header", logoHidden && !open && "logo-hidden")}
      ref={headerRef}
    >
      {/*
        Фон и нижняя линия — на обёртке во всю ширину окна, а не на Container:
        у того max-width, и на широком мониторе полоса меню обрывалась,
        не доходя до краёв, тогда как полоса логотипа шла от края до края.
      */}
      <div className="nav-row">
      <Container className="nav-inner">
        <button
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? t("common.menuClose") : t("common.menuOpen")}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="main-nav"
          aria-label={t("nav.mainAria")}
          className={cn("nav-links", open && "open")}
        >
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
              onClick={() => {
                setActiveSection(link.href.slice(1));
                setOpen(false);
              }}
            >
              {t(link.key)}
            </a>
          ))}

          {/*
            Две ссылки вместо подстановки адреса через скрипт: показ решают
            стили, и граница 760px остаётся в одном месте. Скрытая ссылка
            убрана из обхода по Tab и от скринридера — display: none.
          */}
          <a
            href="#contact"
            className="nav-cta-wide"
            aria-current={activeSection === "contact" ? "location" : undefined}
            onClick={() => {
              setActiveSection("contact");
              setOpen(false);
            }}
          >
            <strong>{t("nav.contact")}</strong>
          </a>

          {/* На телефоне «Կապ մեզ հետ» сразу набирает первый номер центра. */}
          <a href={`tel:${PHONE_1_TEL}`} className="nav-cta-phone" onClick={() => setOpen(false)}>
            <strong>{t("nav.contact")}</strong>
          </a>
        </nav>

      </Container>
      </div>
      <div className="brand-bar" inert={logoHidden && !open}>
      <Container>
        <a className="brand" href="#hero" aria-label={t("nav.brandAria")}>
          <img className="logo-wordmark" src="/images/logo.webp" alt="Արևէ" width={187} height={120} />
          <span className="brand-tagline">{t("nav.tagline")}</span>
        </a>
      </Container>
      </div>
    </header>
    <div className="site-header-spacer" aria-hidden="true" />
    </>
  );
};
