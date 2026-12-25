import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Weekly Logic Arena",
  description:
    "Playable weekly chess tactics and rotating probability & data analytics riddles on CogitoiQ Lab.",
};

export default function ArenaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
