import { Facebook, Instagram, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export const supportEmail = "cellz.swap@gmail.com";

const socialProfiles = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/cellz.in?fqnt=eHljeXh4bnBpaXIy&utm_source=qr",
    icon: Instagram,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1DAUybYfdG/?mibextid=wwXIfr",
    icon: Facebook,
  },
];

export function ContactLinks() {
  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <a
        href={`mailto:${supportEmail}`}
        className="!mb-0 !flex max-w-full items-center gap-2 text-primary font-semibold"
      >
        <Mail size={16} className="shrink-0" aria-hidden="true" />
        <span className="break-all">{supportEmail}</span>
      </a>
      <div className="flex gap-2" aria-label="CellZ social profiles">
        {socialProfiles.map(({ name, href, icon: Icon }) => (
          <Button key={name} asChild variant="outline" size="icon">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`CellZ on ${name}`}
              title={`CellZ on ${name}`}
              className="!mb-0 !inline-flex"
            >
              <Icon aria-hidden="true" />
            </a>
          </Button>
        ))}
      </div>
    </div>
  );
}