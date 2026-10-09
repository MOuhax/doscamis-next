import Link from "next/link";

const accountLinks = [
  {
    id: 1,
    label: "Accedi / Registrati",
    href: "/my-account",
  },
  {
    id: 2,
    label: "Carrello",
    href: "/cart",
  },
  {
    id: 3,
    label: "Lista Desideri",
    href: "/wishlist",
  },
  {
    id: 4,
    label: "Negozio",
    href: "/shop",
  },
  {
    id: 5,
    label: "Traccia Ordine",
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
              className="text-base duration-200 ease-out hover:text-[#dc2626]"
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
