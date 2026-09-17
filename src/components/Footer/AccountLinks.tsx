import Link from "next/link";

const accountLinks = [
  {
    id: 1,
    label: "Login / Register",
    href: "/my-account",
  },
  {
    id: 2,
    label: "Cart",
    href: "/cart",
  },
  {
    id: 3,
    label: "Wishlist",
    href: "/wishlist",
  },
  {
    id: 4,
    label: "Shop",
    href: "/shop",
  },
  {
    id: 5,
    label: "Track order",
    href: "/order-tracking",
  },
];
export default function AccountLinks() {
  return (
    <div className="w-full sm:w-auto">
      <h2 className="mb-7.5 text-xl font-semibold text-dark">Account</h2>

      <ul className="flex flex-col gap-3.5">
        {accountLinks.map((link) => (
          <li key={link.id}>
            <Link
              className="text-base duration-200 ease-out hover:text-[#e11d48]"
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
