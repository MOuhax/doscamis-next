import { Category } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <Link
      href={`/categories/${item.slug}`}
      className="flex flex-col items-center group"
    >
      {/* Image container with hover effect */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-4 rounded-2xl bg-mist flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
        {/* Diagonal accent on hover */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-electric/0 to-electric/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          aria-hidden="true"
        />
        {item.img && (
          <Image
            src={item.img}
            alt={item.title || "Category"}
            width={72}
            height={72}
            className="relative z-10 object-contain transition-transform duration-300 group-hover:scale-110"
            style={{ width: "auto", height: "auto" }}
          />
        )}
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold text-center transition-colors duration-200 font-display text-ink group-hover:text-electric">
        {item.title}
      </h3>
    </Link>
  );
};

export default SingleItem;
