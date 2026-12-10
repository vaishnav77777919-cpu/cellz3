import { Smartphone, Laptop, Tablet, Watch } from "lucide-react";
import { type Device } from "@/data/devices";
import { devicePictures } from "@/data/device-pictures";
export function DeviceImage({ device, className = "" }: { device: Device; className?: string }) {
  const url = devicePictures[device.id];
  if (!url) {
    const Icon =
      device.category === "laptop"
        ? Laptop
        : device.category === "tablet"
          ? Tablet
          : device.category === "watch"
            ? Watch
            : Smartphone;
    return (
      <span className={`device-photo device-photo-missing ${className}`}>
        <Icon aria-label={device.name} />
      </span>
    );
  }
  return <img src={url} alt={device.name} loading="lazy" className={`device-photo ${className}`} />;
}
