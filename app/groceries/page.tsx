import type { Metadata } from "next"
import { GroceryCatalog } from "@/components/grocery-catalog"

export const metadata: Metadata = {
  title: "Grocery Catalog | Thuba Tlala",
  description: "Browse pantry products and rand prices copied from Makro's Pantry category.",
}

export default function GroceriesPage() {
  return <GroceryCatalog />
}
