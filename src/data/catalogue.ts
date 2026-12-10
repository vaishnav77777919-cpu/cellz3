import { type Device } from "./devices";
export type CatalogueSort = "popular" | "name" | "high" | "low";
export const cataloguePageSize = 24;
export function browseDevices(
  all: Device[],
  category: string,
  brand: string,
  query: string,
  sort: string,
  letter = "All",
) {
  return all
    .filter(
      (d) =>
        d.category === category &&
        (brand === "All brands" || d.brand === brand) &&
        d.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (letter === "All" || d.name.toUpperCase().startsWith(letter)),
    )
    .sort((a, b) =>
      sort === "high"
        ? b.price - a.price
        : sort === "low"
          ? a.price - b.price
          : sort === "name"
            ? a.name.localeCompare(b.name, "en", { numeric: true })
            : 0,
    );
}
