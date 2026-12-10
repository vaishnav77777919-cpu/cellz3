import symbol from "@/assets/cellz-phone-symbol-blue.webp.asset.json";

export function CellZLogo() {
  return (
    <span className="cellz-logo" role="img" aria-label="CellZ">
      <img className="cellz-logo-symbol" src={symbol.url} alt="" width={285} height={280} fetchPriority="high" />
      <span className="cellz-logo-text" aria-hidden="true">Cell<span>Z</span></span>
    </span>
  );
}