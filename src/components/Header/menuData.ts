import type { MenuItem } from "./types";

export const menuData: MenuItem[] = [
  {
    title: "New arrivals",
    path: "/shop?sort=newest",
  },
  {
    title: "Shop",
    path: "/shop",
  },

  {
    title: "Pages",
    submenu: [
      {
        title: "My account",
        path: "/my-account",
      },
      {
        title: "Checkout",
        path: "/checkout",
      },
      {
        title: "Cart",
        path: "/cart",
      },
      {
        title: "Wishlist",
        path: "/wishlist",
      },
      {
        title: "Track order",
        path: "/order-tracking",
      },
      {
        title:"Privacy Policy",
        path:"/privacy-policy"
      },
      {
        title:"Terms & Conditions",
        path:"/terms-conditions"
      }
    ],
  },
  {
    title: "Contact",
    path: "/contact",
  },
];
