import {
  BookOpenTextIcon,
  ChartLineUpIcon,
  ExamIcon,
  HouseIcon,
  type Icon,
} from "@phosphor-icons/react";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  /** Подсвечивать пункт и на вложенных страницах */
  prefix?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Главная", icon: HouseIcon },
  { href: "/notes", label: "Конспекты", icon: BookOpenTextIcon, prefix: true },
  { href: "/practice", label: "Практика", icon: ExamIcon, prefix: true },
  { href: "/progress", label: "Прогресс", icon: ChartLineUpIcon, prefix: true },
];
