"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { SearchIcon } from "@/components/Header/icons";
import { useCopy } from "@/i18n/client";

const SearchModal = dynamic(() => import("@/components/Header/SearchModal"));

export default function HomeSearch() {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="flex h-11 w-full items-center gap-2.5 rounded-full bg-[#f2f4f7] px-4 text-left text-sm text-[#475467] transition-colors hover:bg-gray-3 lg:max-w-sm"
      >
        <SearchIcon />
        {copy.searchShirtsTeamsLeagues}
      </button>
      {open && <SearchModal isOpen onClose={() => setOpen(false)} />}
    </>
  );
}
