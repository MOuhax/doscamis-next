"use client";
import { useCopy } from "@/i18n/client";
import { ChevronUpIcon } from "@/assets/icons";
import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const copy = useCopy();
  const [isVisible, setIsVisible] = useState(false);

  // Top: 0 takes us all the way back to the top of the page
  // Behavior: smooth keeps it smooth!
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    // Button is displayed after scrolling for 500 pixels
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);

    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <>
      {isVisible && (
        <button
          data-floating-shortcut
          onClick={scrollToTop}
          aria-label={copy.backToTop}
          className={`items-center justify-center size-12 rounded-full border border-[#e5e5e5] bg-white shadow-lg ease-out duration-200 hover:-translate-y-0.5 hover:bg-[#f5f5f5] fixed bottom-[88px] right-6 sm:bottom-[104px] sm:right-8 z-999 ${
            isVisible ? "flex" : "hidden"
          }`}
        >
          <ChevronUpIcon className="fill-[#262626] size-5" />
        </button>
      )}
    </>
  );
}
