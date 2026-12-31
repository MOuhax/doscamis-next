import { navigationLabels } from "../../i18n/navigation";
import type { Copy } from "@/i18n/messages";
import { SEASON_COLLECTION } from "../../utils/seasonCollection";
import type { MenuGroup, MenuItem, MenuLink } from "./types";

const serieA = { title: "Serie A", path: "/categories/serie-a" };
const laLiga = { title: "LaLiga", path: "/categories/la-liga" };

export function getMenuData(copy: Copy, locale: string): MenuItem[] {
  const spain = { title: copy.navSpain, path: "/categories/espana" };
  const italy = { title: copy.italy, path: "/categories/italia" };
  const brazil = { title: copy.navBrazil, path: "/categories/nazionali?squadra=brasile" };
  const kids = { title: copy.kids, path: "/categories/completini-bambino" };
  const retro = { title: "Retro", path: "/categories/retro" };
  return [
    { title: navigationLabels(locale).shop, path: "/shop" },
    { title: copy.seasonCollection, path: `/categories/${SEASON_COLLECTION}`, featured: true },
    locale === "es" ? laLiga : serieA,
    ...(locale === "es" ? [spain, kids, retro] : [retro, kids]),
    {
      title: copy.navTeamsLeagues,
      group: "teams",
      submenu: [
        { title: "Premier League", path: "/categories/premier-league" },
        locale === "es" ? serieA : { ...laLiga, title: "La Liga" },
        { title: "Bundesliga", path: "/categories/bundesliga" },
        { title: "Ligue 1", path: "/categories/ligue-1" },
        { title: copy.otherLeagues, path: "/categories/altri-campionati" },
      ],
    },
    {
      title: copy.navNationalTeams,
      group: "national",
      submenu: [
        ...(locale === "es" ? [spain, italy, brazil] : [italy, brazil, spain]),
        { title: copy.label2026WorldCup, path: "/categories/world-cup-2026" },
        { title: copy.allNationalTeams, path: "/categories/nazionali" },
      ],
    },
    {
      title: copy.navOtherCollections,
      group: "other",
      submenu: [
        { title: copy.specialEditions, path: "/categories/special-edition" },
        { title: copy.tracksuits, path: "/categories/completi-lunghi" },
        { title: copy.jackets, path: "/categories/giacche" },
        { title: copy.trainingKits, path: "/categories/set-training-kit" },
        { title: copy.trainingShorts, path: "/categories/completi-corti" },
        { title: "2TSKits x Corteiz", path: "/categories/2tskits-x-corteiz" },
        { title: "2TSKits x Stüssy", path: "/categories/2tskits-x-stussy" },
        { title: "2TSKits x Hello Kitty", path: "/categories/2tskits-x-hello-kitty" },
      ],
    },
  ];
}

export function getHelpMenu(copy: Copy, locale: string): MenuGroup {
  const submenu: MenuLink[] = [
    { title: navigationLabels(locale).faq, path: "/faq" },
    { title: copy.navContact, path: "/contact" },
  ];
  if (locale === "es") submenu.push({ title: "Blog", path: "/blog" });
  return { title: copy.navHelp, group: "help", submenu };
}
