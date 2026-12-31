"use client";
import { useLocale } from "use-intl";

import Image from "next/image";
import LanguageSwitch from "@/i18n/LanguageSwitch";
import { Link, useCopy } from "@/i18n/client";
import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { getHelpMenu, getMenuData } from "./menuData";
import { spainPriority } from "@/utils/shopCollections";
import { trackMenuOpen } from "./menuAnalytics";
import type { MenuTeams } from "./types";
import MobileMenu from "./MobileMenu";
import DesktopMenu from "./DesktopMenu";
import dynamic from "next/dynamic";
import { SearchIcon, HeartIcon, CartIcon, MenuIcon, CloseIcon } from "./icons";
import { useAppSelector } from "@/redux/store";
import AnnouncementBar from "./AnnouncementBar";

const SearchModal = dynamic(() => import("./SearchModal"));

const MainHeader = ({ teams: originalTeams }: { teams: MenuTeams }) => {
  const copy = useCopy();
  const locale = useLocale();
  const teams = locale === "es" ? {
    ...originalTeams,
    clubs: [...originalTeams.clubs].sort((a, b) => spainPriority(a) - spainPriority(b)),
  } : originalTeams;
  const menuData = getMenuData(copy, locale);
  const help = getHelpMenu(copy, locale);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const { handleCartClick, cartCount } = useCart();
  const wishlistCount = useAppSelector((state) => state.wishlistReducer).items?.length;

  const handleOpenCartModal = () => {
    handleCartClick();
  };

  // Sticky menu
  const handleStickyMenu = () => {
    if (window.scrollY >= 80) {
      setStickyMenu(true);
    } else {
      setStickyMenu(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    return () => {
      window.removeEventListener("scroll", handleStickyMenu);
    };
  }, []);

  // Close mobile menu when screen size changes to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setNavigationOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <header
        className={`fixed left-0 top-0 w-full z-50 bg-white transition-all  ease-in-out duration-300 ${
          stickyMenu && "shadow-sm"
        }`}
      >
        <AnnouncementBar />

        {/* Main Header */}
        <div className="mx-auto max-w-7xl px-2 min-[380px]:px-4">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Logo */}
            <div className="shrink-0">
              <Link className="flex items-center gap-1.5 py-2" href="/" aria-label="DosCamis">
                <Image
                  src="/images/doscamis/logo.svg"
                  alt=""
                  width={48}
                  height={48}
                  className="h-10 w-10 min-[380px]:h-12 min-[380px]:w-12 object-contain"
                  priority
                />
                <span className="font-display text-lg min-[380px]:text-2xl font-black uppercase leading-none tracking-tight text-black">
                  Camis
                </span>
              </Link>
            </div>

            {/* Desktop Menu - Center */}
            <div className="hidden xl:flex flex-1 justify-center">
              <DesktopMenu menuData={menuData} teams={teams} help={help} />
            </div>

            {/* Action Buttons */}
            <div className="flex shrink-0 items-center gap-1 min-[360px]:gap-2 min-[390px]:gap-3">
              <LanguageSwitch />
              <button
                className="transition hover:text-[#dc2626] focus:outline-none"
                onClick={() => setSearchModalOpen(true)}
                aria-label={copy.search}
              >
                <SearchIcon />
              </button>

              <Link
                href="/wishlist"
                className="relative text-gray-700 transition hover:text-[#dc2626] focus:outline-none"
                aria-label={copy.wishlist}
              >
                <HeartIcon />
                <span className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] text-white bg-red-600 text-[10px] font-normal rounded-full inline-flex items-center justify-center">
                  {wishlistCount}
                </span>
              </Link>

              <button
                className="relative text-gray-700 transition hover:text-[#dc2626] focus:outline-none"
                onClick={handleOpenCartModal}
                aria-label={copy.cart}
              >
                <CartIcon />
                <span className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] text-white bg-red-600 text-[10px] font-normal rounded-full inline-flex items-center justify-center">
                  {cartCount || 0}
                </span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                className="min-[360px]:ml-2 -mr-1 flex items-center justify-center p-2 border-l border-gray-3 transition xl:hidden focus:outline-none"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={navigationOpen}
                onClick={() => {
                  trackMenuOpen("mobile", "main");
                  setNavigationOpen(true);
                }}
                aria-label={navigationOpen ? copy.closeMenu : copy.openMenu}
              >
                {navigationOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>
      </header>
      {/* Pages offset for the header only, so push them down by the announcement bar height */}
      <div className="h-8" aria-hidden="true" />

      {/* Mobile Menu - Offcanvas */}

      {navigationOpen && (
        <MobileMenu onClose={() => setNavigationOpen(false)} menuData={menuData} teams={teams} help={help} />
      )}
      {searchModalOpen && <SearchModal isOpen onClose={() => setSearchModalOpen(false)} />}
    </>
  );
};

export default MainHeader;
