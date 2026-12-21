import {
  BatteryCharging, Car, Cpu, Handshake, Headphones, Languages,
  Network, PanelsTopLeft, PiggyBank, ShieldCheck, Sun, Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  translator: Languages,
  "solar-panel": PanelsTopLeft,
  sun: Sun,
  savings: PiggyBank,
  battery: BatteryCharging,
  microchip: Cpu,
  shield: ShieldCheck,
  handshake: Handshake,
  network: Network,
  truck: Truck,
  car: Car,
  support: Headphones,
} as const;

export type PublicIconName = keyof typeof ICON_MAP;

type PublicIconProps = {
  name: PublicIconName;
  className?: string;
  alt?: string;
  decorative?: boolean;
};

export function PublicIcon({
  name,
  className,
  alt,
  decorative = true,
}: PublicIconProps) {
  const Icon = ICON_MAP[name];

  return (
    <Icon
      className={cn("size-6 shrink-0", className)}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : alt ?? name}
      role={decorative ? undefined : "img"}
      strokeWidth={1.8}
    />
  );
}

export const SolarPanelIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="solar-panel" {...props} />
);
export const SunIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="sun" {...props} />
);
export const SavingsIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="savings" {...props} />
);
export const BatteryIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="battery" {...props} />
);
export const MicrochipIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="microchip" {...props} />
);
export const ShieldIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="shield" {...props} />
);
export const HandshakeIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="handshake" {...props} />
);
export const NetworkIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="network" {...props} />
);
export const TruckIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="truck" {...props} />
);
export const CarIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="car" {...props} />
);
export const SupportIcon = (props: Omit<PublicIconProps, "name">) => (
  <PublicIcon name="support" {...props} />
);
