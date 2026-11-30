import { makroProducts } from "@/lib/makro-products"

export const stockvelPackages = {
  starter: { id: "starter", name: "Starter Package", amountCents: 65000 },
  family: { id: "family", name: "Family Package", amountCents: 120000 },
  community: { id: "community", name: "Community Package", amountCents: 280000 },
  premium: { id: "premium", name: "Premium Package", amountCents: 450000 },
} as const

export const groceryProducts = makroProducts.map((product, index) => ({
  id: index,
  name: product.name,
  category: product.category,
  amountCents: Math.round(product.price * 100),
}))

export function formatZar(amountCents: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountCents / 100)
}
