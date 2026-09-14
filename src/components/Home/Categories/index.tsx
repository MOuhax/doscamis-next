import { getCategories } from "@/get-api-data/category";
import CategoryCarouselArea from "./CategoryCarouselArea";

const Categories = async () => {
  const categories = await getCategories();

  return (
    <section className="relative py-16 overflow-hidden bg-white">
      {/* Subtle diagonal accent */}
      <div
        className="absolute bottom-0 left-0 w-1/4 h-32 bg-gradient-to-t from-mist to-transparent -skew-x-12 origin-bottom-left"
        aria-hidden="true"
      />

      <div className="relative w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        <CategoryCarouselArea categories={categories} />
      </div>
    </section>
  );
};

export default Categories;
