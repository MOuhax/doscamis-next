
export type ProductImage = {
  url: string;
  alt: string | null;
  order: number;
};

export type Product = {
  id: string;
  title: string;
  price: number;
  discountedPrice?: number | null;
  slug: string;
  quantity: number;
  createdAt?: Date;
  updatedAt: Date;
  reviews: number;
  shortDescription: string;
  tags?: string[];
  category?: {
    title: string;
    slug?: string;
  } | null;
  productVariants: {
    color: string;
    image: string | null;
    size: string;
    isDefault: boolean;
  }[];
  productImages?: ProductImage[];
};


export type IProductByDetails = {
  id: string;
  title: string;
  shortDescription: string;
  description: string | null;
  price: number;
  discountedPrice?: number | null;
  slug: string;
  quantity: number;
  updatedAt: Date;
  category: {
    title: string;
    slug: string;
  } | null;
  productVariants: {
    color: string;
    image: string | null;
    size: string;
    isDefault: boolean;
  }[];
  productImages?: ProductImage[];
  reviews: number;
  additionalInformation: {
    name: string;
    description: string;
  }[];
  customAttributes: {
    attributeName: string;
    attributeValues: {
      id: string;
      title: string;
    }[];
  }[];
  body: string | null;
  tags: string[] | null;
  offers: string[] | null;
  sku: string | null;
};
