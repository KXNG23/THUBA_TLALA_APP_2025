import { GoogleSearchIntegration } from "@/components/google-search-integration"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function GoogleIntegrationPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/hd-stock-search" className="flex items-center space-x-2 text-green-600 hover:text-green-700">
              <ArrowLeft className="h-5 w-5" />
              <span>Back to HD Search</span>
            </Link>
            <div className="flex items-center space-x-3">
              <Image src="/logo.png" alt="Thuba Tlala Logo" width={40} height={40} />
              <span className="text-xl font-bold text-green-800">THUBA TLALA</span>
            </div>
          </div>
          <nav aria-label="Main navigation" className="mt-3 border-t border-gray-100 pt-3">
            <Link href="/groceries" className="inline-flex rounded-full px-3 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50">Groceries</Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-8">
        <GoogleSearchIntegration />
      </main>

      {/* Footer */}
      <footer className="bg-green-800 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Image src="/logo.png" alt="Thuba Tlala Logo" width={40} height={40} />
            <span className="text-xl font-bold">THUBA TLALA</span>
          </div>
          <p className="text-green-200">Fresh from Farm to Table - Supporting Local Communities</p>
        </div>
      </footer>
    </div>
  )
}
