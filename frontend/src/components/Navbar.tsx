import {
  Activity,
  ChartNoAxesCombined,
  SlidersHorizontal,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { Page } from "../types";

interface NavbarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

interface NavigationItem {
  id: Page;
  label: string;
  icon: LucideIcon;
}

function Navbar({
  activePage,
  setActivePage,
}: NavbarProps) {

  const pages: NavigationItem[] = [
    {
      id: "live",
      label: "Live",
      icon: Activity,
    },
    {
      id: "history",
      label: "History",
      icon: ChartNoAxesCombined,
    },
    {
      id: "control",
      label: "Control",
      icon: SlidersHorizontal,
    },
  ];

  return (
    <nav className="nav nav-pills nav-fill gap-2 mb-4">

      {pages.map((page) => {
        const Icon = page.icon;

        return (
          <button
            key={page.id}
            type="button"
            className={`nav-link ${
              activePage === page.id
                ? "nav-barbie-active"
                : "nav-barbie"
            }`}
            onClick={() => setActivePage(page.id)}
            aria-current={
              activePage === page.id
                ? "page"
                : undefined
            }
          >
            <Icon size={19} className="me-2" />
            {page.label}
          </button>
        );
      })}

    </nav>
  );
}

export default Navbar;
