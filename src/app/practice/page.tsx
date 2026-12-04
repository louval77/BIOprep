import type { Metadata } from "next";
import { Practice } from "@/components/practice/practice";

export const metadata: Metadata = { title: "Практика" };

export default function PracticePage() {
  return <Practice />;
}
