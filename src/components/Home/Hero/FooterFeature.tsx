import React from "react";
import Image from "next/image";

const featureData = [
  {
    img: "/images/icons/icon-01.svg",
    title: "Spedizione Gratuita",
    description: "Per ordini sopra 200 €",
  },
  {
    img: "/images/icons/icon-02.svg",
    title: "Resi e Rimborsi",
    description: "Reso entro 14 giorni",
  },
  {
    img: "/images/icons/icon-03.svg",
    title: "Pagamenti Sicuri 100%",
    description: "Pagamenti garantiti e sicuri",
  },
  {
    img: "/images/icons/icon-04.svg",
    title: "Assistenza 24/7",
    description: "Sempre a tua disposizione",
  },
];

const FooterFeature = () => {
  return (
    <section className="pb-[60px]">
      <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-8 xl:px-0 ">
        <div className="flex flex-wrap items-center gap-7.5 xl:gap-12.5">
          {featureData.map((item, key) => (
            <div className="flex items-center gap-4" key={key}>
              <Image src={item.img} alt="icons" width={40} height={41} />

              <div>
                <h3 className="text-lg font-semibold text-dark">
                  {item.title}
                </h3>
                <p className="text-sm">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FooterFeature;
