"use client"

import { useMemo, useState } from "react"
import { Search, Tag, ShoppingCart } from "lucide-react"
import Image from "next/image"
import { ResponsiveHeader } from "@/components/responsive-header"
import { CheckoutForm } from "@/components/checkout-form"
import { makroCategories, makroProducts } from "@/lib/makro-products"
import { getMakroProductImage } from "@/lib/makro-product-images"
import { formatZar } from "@/lib/payments/catalog"

const currency = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function GroceryCatalog() {
  const [activeCategory, setActiveCategory] = useState<string>("All products")
  const [search, setSearch] = useState("")
  const [cart, setCart] = useState<Record<number, number>>({})

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return makroProducts.filter((product) => {
      const matchesCategory = activeCategory === "All products" || product.category === activeCategory
      const matchesSearch = !normalizedSearch || product.name.toLowerCase().includes(normalizedSearch)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, search])

  const cartItems = Object.entries(cart)
    .map(([index, quantity]) => ({ productIndex: Number(index), quantity, product: makroProducts[Number(index)] }))
    .filter((item) => item.quantity > 0 && item.product)
  const totalCents = cartItems.reduce((total, item) => total + Math.round(item.product.price * 100) * item.quantity, 0)

  function changeQuantity(productIndex: number, change: number) {
    setCart((current) => {
      const nextQuantity = (current[productIndex] ?? 0) + change
      if (nextQuantity <= 0) {
        const next = { ...current }
        delete next[productIndex]
        return next
      }
      if (nextQuantity > 20) return current
      return { ...current, [productIndex]: nextQuantity }
    })
  }

  return (
    <main className="min-h-screen bg-[#f7f8f4] text-[#1d3026]">
      <ResponsiveHeader currentPage="groceries" />

      <section className="border-b border-green-950/10 bg-[#173d2c] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between md:py-16 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Everyday groceries, clearly priced.</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-green-100/85">
              Browse everyday pantry essentials and compare prices for your household.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-[#dce4dc] pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#52705c]">PANTRY CATALOG</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">{filteredProducts.length} products</h2>
          </div>
          <label className="relative block w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#708477]" aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search pantry products"
              className="w-full rounded-xl border border-[#d7e0d7] bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-[#8a9a8d] focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15"
            />
          </label>
        </div>

        <nav aria-label="Product categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {["All products", ...makroCategories].map((category) => {
            const selected = activeCategory === category
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39734c] ${
                  selected ? "bg-[#245d3b] text-white" : "border border-[#dce4dc] bg-white text-[#53675a] hover:border-[#8eab96] hover:text-[#245d3b]"
                }`}
              >
                {category}
              </button>
            )
          })}
        </nav>

        {filteredProducts.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product, index) => (
              <article
                key={`${product.category}-${product.name}-${product.price}-${index}`}
                className="group flex min-h-52 flex-col rounded-2xl border border-[#e0e6df] bg-white p-4 shadow-[0_2px_10px_rgba(25,55,35,0.035)] transition hover:-translate-y-0.5 hover:border-[#b7cbb9] hover:shadow-[0_10px_28px_rgba(25,55,35,0.09)] sm:p-5"
              >
                <div className="relative mb-4 aspect-square overflow-hidden rounded-xl bg-[#f7f8f4]">
                  <Image
                    src={getMakroProductImage(makroProducts.indexOf(product))}
                    alt={product.name}
                    width={312}
                    height={312}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                  />
                  {product.originalPrice ? (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#fff3e2] px-2.5 py-1 text-[11px] font-semibold text-[#a55f15]">
                      <Tag className="h-3 w-3" aria-hidden="true" /> Sale
                    </span>
                  ) : null}
                </div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#728376]">{product.category}</p>
                <h3 className="flex-1 text-sm font-semibold leading-5 text-[#24372a] sm:text-[15px]">{product.name}</h3>
                <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-[#edf0eb] pt-4">
                  <span className="text-lg font-bold tracking-tight text-[#245d3b]">{currency.format(product.price)}</span>
                  {product.originalPrice ? (
                    <span className="text-xs text-[#8b968d] line-through">{currency.format(product.originalPrice)}</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => changeQuantity(makroProducts.indexOf(product), 1)}
                  disabled={(cart[makroProducts.indexOf(product)] ?? 0) >= 20}
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#245d3b] px-4 text-sm font-semibold text-white transition hover:bg-[#173d2c] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]"
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  {(cart[makroProducts.indexOf(product)] ?? 0) > 0 ? `Add another (${cart[makroProducts.indexOf(product)]})` : "Add to cart"}
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#cbd8cc] bg-white px-6 py-16 text-center">
            <Search className="mx-auto h-7 w-7 text-[#7b8c7e]" aria-hidden="true" />
            <p className="mt-3 font-semibold">No products found</p>
            <p className="mt-1 text-sm text-[#66776a]">Try another product name or category.</p>
          </div>
        )}

        {cartItems.length > 0 ? (
          <section id="cart" className="mt-10 scroll-mt-28 rounded-3xl border border-[#dce4dc] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="cart-heading">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#edf0eb] pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#718176]">Ready when you are</p>
                <h2 id="cart-heading" className="mt-1 text-2xl font-semibold text-[#173d2c]">Your grocery cart</h2>
              </div>
              <p className="text-lg font-bold text-[#245d3b]">{formatZar(totalCents)}</p>
            </div>
            <ul className="divide-y divide-[#edf0eb]">
              {cartItems.map(({ productIndex, quantity, product }) => (
                <li key={productIndex} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#24372a]">{product.name}</p>
                    <p className="mt-1 text-xs text-[#718176]">{formatZar(Math.round(product.price * 100))} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => changeQuantity(productIndex, -1)} aria-label={`Remove one ${product.name}`} className="grid size-9 place-items-center rounded-full border border-[#dce4dc] font-semibold text-[#245d3b] hover:bg-[#f2f7f1]">−</button>
                    <span className="w-5 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
                    <button type="button" onClick={() => changeQuantity(productIndex, 1)} aria-label={`Add one ${product.name}`} disabled={quantity >= 20} className="grid size-9 place-items-center rounded-full border border-[#dce4dc] font-semibold text-[#245d3b] hover:bg-[#f2f7f1] disabled:opacity-50">+</button>
                  </div>
                  <p className="w-20 text-right text-sm font-semibold">{formatZar(Math.round(product.price * 100) * quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-[#edf0eb] pt-6">
              <h3 className="mb-4 text-lg font-semibold text-[#173d2c]">Delivery and payment</h3>
              <CheckoutForm
                orderType="grocery"
                productItems={cartItems.map(({ productIndex, quantity }) => ({ productIndex, quantity }))}
                totalCents={totalCents}
              />
            </div>
          </section>
        ) : null}

        <p className="mt-8 border-t border-[#dce4dc] pt-5 text-xs leading-5 text-[#758478]">
          Product names, prices, and pack photos were sourced from the linked Makro Pantry page. Retail prices and availability can change; verify current details with Makro before purchasing. This catalog is not affiliated with or endorsed by Makro.
        </p>
      </section>
    </main>
  )
}
