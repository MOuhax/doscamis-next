export type MenuLink = {
  title: string;
  path: string;
  featured?: boolean;
};

export type MenuGroup = {
  title: string;
  group: "teams" | "national" | "other" | "help";
  submenu: MenuLink[];
};

export type MenuItem = MenuLink | MenuGroup;

// Only public names cross the server boundary. Sales counts stay on the server.
export type MenuTeams = {
  clubs: string[];
  countries: string[];
  kidsOnly: string[];
};
