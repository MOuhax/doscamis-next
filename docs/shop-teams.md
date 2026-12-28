# Shop teams

The shop and collection filters use `src/utils/filterTeams.ts`. They first check the club directory in `src/utils/clubs.ts`, then look for national team names. The team count changes with the collection and the shopper's other filters. A product that has no team still appears under All.

Add new clubs to the directory with a local crest. For national teams, add the flag code, Italian name and any other spellings to the national team list. Keep the flag in `public/images/flags`. Run `npm run catalog:check-shop` to check season ordering, representative aliases and the December 2026 import.

## Image sources

The December update used the [2025–26 crest collection by diegosy12](https://github.com/diegosy12/Escudos_Futbol_2025-26/tree/39144cede1db031cb3aad33110569c9ca165240f) for 60 club crests. Five came from the clubs themselves, [ACR Messina](https://acrmessina.store/wp-content/uploads/2025/10/ACR-MESSINA-LOGO-2025-1-scaled.png), [Catania](https://shop.cataniafc.it/cdn/shop/files/ESE_-_logo_CATANIA.svg?v=1752157854&width=600), [L.R. Vicenza](https://www.lrvicenza.net/wp-content/uploads/2022/06/cropped-favicon_lr-vicenza-192x192.png), [FC Versailles](https://fcversailles.com/wp-content/uploads/2023/07/Logo-FC-Versailles.png) and [Olympique de Marseille](https://www.om.fr/fr/branding).

National flags are WebP renditions of the 4×3 SVGs in [flag-icons 7.3.2](https://github.com/lipis/flag-icons/tree/v7.3.2) by Panayiotis Lipiridis. The [MIT license](../public/images/flags/LICENSE.txt) accompanies the files.
