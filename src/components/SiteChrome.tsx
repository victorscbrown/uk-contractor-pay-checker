import type { ReactNode } from "react";
import { TAX_YEAR } from "../siteCopy";

export function SiteHeader({ children }: { children: ReactNode }) {
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true">CP</span>
        <span className="brand-name">UK Contractor <strong>Pay Checker</strong></span>
      </a>
      {children}
    </header>
  );
}

/** Pages linked from every footer. Add each new guide here. */
export const FOOTER_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/", label: "Umbrella take-home calculator" },
  { href: "/inside-ir35/", label: "What inside IR35 means" },
  { href: "/rolled-up-holiday-pay/", label: "Rolled-up holiday pay explained" }
];

export function SiteFooter() {
  return (
    <footer className="footer">
      <span>UK Contractor Pay Checker</span>
      <span>{TAX_YEAR} umbrella PAYE estimate · Not financial, tax or legal advice</span>
      <nav className="footer-links" aria-label="Site pages">
        {FOOTER_LINKS.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
      <p className="footer-disclaimer">This estimates your pay only. It does not check umbrella-company or agency compliance, identify who is responsible for PAYE in the supply chain, or verify that tax has been paid to HMRC.</p>
    </footer>
  );
}
