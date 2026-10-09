import Link from "next/link";

const quickLinks = [
  {
    id: 1,
    label: "Blog",
    href: "/blog",
  },
  {
    id: 2,
    label: "FAQ",
    href: "/faq",
  },
  {
    id: 3,
    label: "Contatti",
    href: "/contact",
  },
  {
    id: 4,
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    id: 5,
    label: "Resi e Rimborsi",
    href: "/resi-e-rimborsi",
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
