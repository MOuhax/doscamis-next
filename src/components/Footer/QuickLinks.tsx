import Link from "next/link";

const quickLinks = [
  {
    id: 1,
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    id: 2,
    label: "Politica di Rimborso",
    href: "/terms-conditions",
  },
  {
    id: 3,
    label: "Termini di Utilizzo",
    href: "/terms-condition",
  },
  {
    id: 4,
    label: "FAQ",
    href: "#",
  },
  {
    id: 5,
    label: "Contatti",
    href: "/contact",
  },
];

export default function QuickLinks() {
  return (
    <div className="w-full sm:w-auto">
      <h2 className="mb-7.5 text-xl font-semibold text-dark">Link Utili</h2>

      <ul className="flex flex-col gap-3">
        {quickLinks.map((link) => (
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
