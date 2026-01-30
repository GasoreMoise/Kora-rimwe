// app/page.tsx
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { Phone, MessageCircle, Mail, ChevronRight } from 'lucide-react'
import { ContactForm } from '@/components/ContactForm'

export default function WelcomePage() { 
  return (
    <main className="min-h-screen flex flex-col font-sans">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <section className="bg-[#4B3FBE] text-white text-center py-20 px-4 flex-grow flex flex-col justify-center items-center relative overflow-hidden">
        {/* Background Decorative Blobs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-xl md:text-3xl font-bold leading-tight mb-8 tracking-wide drop-shadow-sm">
            Murakaza neza ! Tugufasha kwigira ikizamini cy’uruhushya rw’agateganyo rwo gutwara ibinyabiziga <br/> (Permis Provisoire)
          </h1>
          <Link 
            href="/login"
            className="inline-flex items-center gap-2 bg-[#2E2580] hover:bg-[#241d66] text-white font-bold py-4 px-12 rounded-lg text-lg transition-all shadow-xl hover:scale-105"
          >
            Tangira <ChevronRight size={20} />
          </Link>
        </div>
      </section>

      {/* --- BIKORA BITE SECTION (How it Works) --- */}
      <section className="bg-white py-24 px-4">
        <h2 className="text-3xl font-bold text-center text-[#4B3FBE] mb-20">
          Bikora bite ?
        </h2>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 px-4 md:px-0">
          
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center group">
            <div className="w-20 h-20 bg-[#4B3FBE] text-white rounded-full flex items-center justify-center text-3xl font-bold mb-8 shadow-lg group-hover:scale-110 transition-transform duration-300">
              1
            </div>
            <p className="text-gray-800 font-semibold text-lg mb-8 leading-relaxed max-w-xs h-16">
              Iyandikishe maze ukore ikizamini cya mbere. Ni ubuntu !
            </p>
            <Link href="/login" className="bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-3 px-10 rounded-md transition-all shadow-md hover:shadow-lg w-48">
              Iyandikishe
            </Link>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center md:border-x border-gray-100 md:px-8 group">
            <div className="w-20 h-20 bg-[#4B3FBE] text-white rounded-full flex items-center justify-center text-3xl font-bold mb-8 shadow-lg group-hover:scale-110 transition-transform duration-300">
              2
            </div>
            <p className="text-gray-800 font-semibold text-lg mb-8 leading-relaxed max-w-xs h-16">
              Ishyura ifatabuguzi ubashe kubona ibizami byinshi
            </p>
            <Link href="/login" className="bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-3 px-10 rounded-md transition-all shadow-md hover:shadow-lg w-48">
              Ibiciro
            </Link>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center group">
            <div className="w-20 h-20 bg-[#4B3FBE] text-white rounded-full flex items-center justify-center text-3xl font-bold mb-8 shadow-lg group-hover:scale-110 transition-transform duration-300">
              3
            </div>
            <p className="text-gray-800 font-semibold text-lg mb-8 leading-relaxed max-w-xs h-16">
              Tangira kwiga ukora amasuzuma ateguye nk'ikizamini
            </p>
            <Link href="/login" className="bg-[#4B3FBE] hover:bg-[#3a309e] text-white font-bold py-3 px-10 rounded-md transition-all shadow-md hover:shadow-lg w-48">
              Tangira
            </Link>
          </div>
        </div>
      </section>

      {/* --- FOOTER / CONTACT SECTION --- */}
      <footer className="bg-[#4B3FBE] text-white py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          
          {/* Left Side: Contact Form */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold mb-4 leading-tight">
              Ugize ikibazo watwegera tukagufasha
            </h2>
            <p className="text-white/80 mb-10 text-sm">
              Ushobora kutwandikira munsi ubutumwa cyangwa ugahitamo uburyo bukunogeye.
            </p>

            <ContactForm />
            {/*
            <form className="space-y-6 max-w-md">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label htmlFor="name" className="w-32 font-semibold text-sm">Amazina :</label>
                <input 
                  type="text" 
                  id="name" 
                  className="flex-1 bg-white text-gray-900 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <label htmlFor="message" className="w-32 font-semibold text-sm mt-3">Ubutumwa :</label>
                <textarea 
                  id="message" 
                  rows={4}
                  className="flex-1 bg-white text-gray-900 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
                ></textarea>
              </div>
              <div className="flex justify-end">
                <button type="button" className="bg-white text-[#4B3FBE] font-bold py-2 px-8 rounded-md hover:bg-gray-100 transition-colors">
                  Ohereza
                </button>
              </div>
            </form>
            */}
          </div>

          {/* Right Side: Contact Details */}
          <div className="space-y-10 md:pl-12 pt-8 md:pt-0 border-t md:border-t-0 md:border-l border-white/20">
            {/* Phone */}
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                <Phone className="text-white" size={24} />
              </div>
              <div>
                <p className="font-semibold text-white/80 text-sm uppercase tracking-wider">Duhamagare kuri</p>
                <p className="font-bold text-lg">0780 340 649</p>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                <MessageCircle className="text-white" size={24} />
              </div>
              <div>
                <p className="font-semibold text-white/80 text-sm uppercase tracking-wider">Twandikire kuri WhatsApp</p>
                <p className="font-bold text-lg">0780 340 649</p>
              </div>
            </div>

             {/* Email */}
             <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                <Mail className="text-white" size={24} />
              </div>
              <div>
                <p className="font-semibold text-white/80 text-sm uppercase tracking-wider">Twandikire kuri email</p>
                <p className="font-bold text-lg">info.korarimwe@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}