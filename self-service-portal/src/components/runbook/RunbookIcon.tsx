import {
  KeyRound, UserPlus, UserX, BadgeCheck, Users, FileBarChart,
  BookOpen, Cog, Shield, Laptop, Package, BarChart3,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  KeyRound, UserPlus, UserX, BadgeCheck, Users, FileBarChart,
  BookOpen, Cog, Shield, Laptop, Package, BarChart3,
};

interface Props {
  name: string;
  className?: string;
}

export function RunbookIcon({ name, className = 'h-5 w-5' }: Props) {
  const Icon = ICON_MAP[name] ?? BookOpen;
  return <Icon className={className} />;
}
