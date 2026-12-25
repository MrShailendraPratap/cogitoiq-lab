import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Data Vault",
  description:
    "Python, SQL, and BI analytics case studies with interactive Recharts visualizations by Shailendra Pratap.",
};

export default function DataVaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
