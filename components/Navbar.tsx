import Link from 'next/link'
import Image from 'next/image' // <--- Import Image component
import { User, LogIn } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="bg-[#4B3FBE] p-4 px-6 md:px-12 flex justify-between items-center text-white shadow-md">
      
      {/* Logo Section */}
      <div className="flex items-center gap-3">
        {/* Actual Image Logo */}
        <Image 
          src="/logos/Logo 1.png"      // <--- Make sure 'logo.png' is in your public folder
          alt="Kora1 Logo"
          width={60}           // Adjust width as needed
          height={60}          // Adjust height as needed
          className="object-contain" // Keeps the logo from stretching
          priority             // Loads the logo immediately
        />
        
        {/* Brand Name Text (Optional - delete this span if your logo already has text) */}
        <span className="font-bold text-xl tracking-wide">Kora1</span>
      </div>

      {/* Navigation Links */}
      <div className="flex items-center gap-6 text-sm font-medium">
        <Link href="/login" className="flex items-center gap-2 hover:text-gray-200 transition-colors opacity-90 hover:opacity-100">
          <User size={18} />
          <span className="hidden sm:inline">Iyandikishe</span>
        </Link>
        <Link href="/login" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all">
          <LogIn size={18} />
          <span>Injira</span>
        </Link>
      </div>
    </nav>
  )
}