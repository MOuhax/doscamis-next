import { Testimonial } from "@/types/testimonial";
import Image from "next/image";

const StarIcon = () => (
  <svg className="w-4 h-4 text-yellow" fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const SingleItem = ({ testimonial }: { testimonial: Testimonial }) => {
  return (
    <div className="h-full p-6 transition-shadow duration-300 bg-white rounded-2xl hover:shadow-lg">
      {/* Stars */}
      <div className="flex items-center gap-0.5 mb-4">
        {[...Array(5)].map((_, i) => (
          <StarIcon key={i} />
        ))}
      </div>

      {/* Quote */}
      <blockquote className="mb-6 text-base leading-relaxed text-slate">
        "{testimonial.review}"
      </blockquote>

      {/* Author */}
      <div className="flex items-center gap-3 pt-4 border-t border-gray-2">
        <div className="overflow-hidden rounded-full w-11 h-11">
          <Image
            src={testimonial.authorImg}
            alt={testimonial.authorName}
            className="object-cover w-full h-full"
            width={44}
            height={44}
          />
        </div>

        <div>
          <h4 className="text-sm font-semibold font-display text-ink">
            {testimonial.authorName}
          </h4>
          <p className="text-xs text-slate">{testimonial.authorRole}</p>
        </div>
      </div>
    </div>
  );
};

export default SingleItem;
