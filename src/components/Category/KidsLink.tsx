import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";
import { KIDS_CATEGORY_SLUG } from "@/utils/kids";

// Kids kits are left out of the team grids, so parents get a way to them. `club` opens the
// kids collection already filtered to that team.
export default function KidsLink({ club, locale = "it" }: { club: string; locale?: Locale }) {
  const copy = messages[locale];
  return (
    <p className="mt-4 text-sm text-slate">
      {copy.lookingForKids}{" "}
      <Link
        href={`/categories/${KIDS_CATEGORY_SLUG}?squadra=${encodeURIComponent(club.toLowerCase())}`}
        className="font-semibold text-ink underline underline-offset-4 hover:text-coral-dark"
      >
        {copy.seeKidsKits}
      </Link>
    </p>
  );
}
