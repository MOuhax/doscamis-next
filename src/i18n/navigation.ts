// Route segments are stable identifiers shared by both storefronts.
// Their visible names are independent of the original URL language.
const labels = {
  es: {
    "categories/espana": "España",
    "/": "Inicio", shop: "Tienda", products: "Productos", categories: "Categorías",
    squadre: "Equipos", cart: "Cesta", wishlist: "Favoritos", contact: "Contacto",
    faq: "Preguntas frecuentes", "chi-siamo": "Quiénes somos", "privacy-policy": "Política de privacidad",
    "conformita-gdpr": "Cumplimiento del RGPD", "politica-di-spedizione": "Política de envíos",
    "resi-e-rimborsi": "Devoluciones y reembolsos", "order-tracking": "Seguimiento del pedido",
    "order-received": "Pedido recibido", "my-account": "Mi cuenta", signin: "Iniciar sesión",
    signup: "Crear cuenta", blog: "Blog",
  },
  en: {
    "categories/espana": "Spain",
    "/": "Home", shop: "Shop", products: "Products", categories: "Categories",
    squadre: "Teams", cart: "Cart", wishlist: "Wishlist", contact: "Contact",
    faq: "FAQ", "chi-siamo": "About us", "privacy-policy": "Privacy policy",
    "conformita-gdpr": "GDPR compliance", "politica-di-spedizione": "Shipping policy",
    "resi-e-rimborsi": "Returns and refunds", "order-tracking": "Order tracking",
    "order-received": "Order received", "my-account": "My account", signin: "Sign in",
    signup: "Create account", blog: "Blog",
  },
};

export function navigationLabels(locale: string) {
  return locale === "es" ? labels.es : labels.en;
}
