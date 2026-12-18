"use client";

import { Link } from "@/i18n/client";
import { useState } from "react";
import type { MenuItem } from "./types";
import { unprefixedPath } from "@/i18n/routes";
import { usePathname } from "next/navigation";

interface DesktopMenuProps {
  menuData: MenuItem[];
  stickyMenu: boolean;
}

const DesktopMenu = ({ menuData, stickyMenu }: DesktopMenuProps) => {
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const pathname = unprefixedPath(usePathname());

  const handleMouseEnter = (index: number) => {
    setActiveDropdown(index);
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

  return (
    <nav className="w-full">
      <ul className="flex flex-wrap items-center justify-center gap-x-4">
        {menuData.map((menuItem, i) => (
          <li
            key={i}
            className="relative group"
            onMouseEnter={() => handleMouseEnter(i)}
            onMouseLeave={handleMouseLeave}
          >
            {menuItem.submenu ? (
              <>
                <button
                  className={`flex items-center gap-1 hover:underline hover:underline-offset-4 font-medium py-3 relative text-sm tracking-wide uppercase ${menuItem.submenu?.some(subItem => pathname === subItem.path) ? "text-dark underline underline-offset-4" : "text-dark"}`}
                >
                  {menuItem.title}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-transform duration-200 ${activeDropdown === i ? "rotate-180" : ""
                      }`}
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {/* Dropdown Menu */}
                <div
                  className={`absolute left-1/2 -translate-x-1/2 border border-gray-200 top-full bg-white shadow-lg rounded-lg p-2 min-w-[180px] z-50 transform transition-all duration-200 ${activeDropdown === i
                      ? "opacity-100 translate-y-0 visible"
                      : "opacity-0 translate-y-2 invisible"
                    }`}
                >
                  {menuItem.submenu.map((subItem, j) => (
                    <Link
                      key={j}
                      href={subItem.path || "#"}
                      className={`block px-4 py-2.5 text-sm font-medium rounded-lg hover:text-dark hover:bg-gray-100 uppercase tracking-wide ${subItem.path && pathname.split('?')[0] === subItem.path.split('?')[0] ? "text-dark" : "text-gray-600"}`}
                    >
                      {subItem.title}
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <Link
                href={menuItem.path || "#"}
                className={`hover:underline hover:underline-offset-4 font-medium py-3 block relative text-sm tracking-wide uppercase ${menuItem.path && pathname.split('?')[0] === menuItem.path.split('?')[0] ? "text-dark underline underline-offset-4" : "text-dark"}`}
              >
                {menuItem.title}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default DesktopMenu;
