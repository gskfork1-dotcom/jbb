import { ShoppingBag, Star, Heart, MapPin, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  return (
    <footer className="bg-white border-t pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 mb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
               <div className="bg-green-700 p-1.5 rounded-lg">
                  <ShoppingBag className="h-6 w-6 text-white" />
               </div>
               <span className="text-2xl font-black text-green-700 tracking-tighter">JBB</span>
               <span className="text-sm text-green-600 hidden sm:inline">Jual Beli Buntu</span>
            </div>
            <p className="text-gray-500 leading-relaxed">
              Pasar digital gotong royong warga Desa Buntu. Bersama kita majukan ekonomi desa melalui hasil bumi dan kerajinan tangan.
            </p>
            <div className="flex gap-4">
               <Link href="#" className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-700 hover:text-white transition-colors">
                  <Star className="h-5 w-5" />
               </Link>
               <Link href="#" className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-700 hover:text-white transition-colors">
                  <Heart className="h-5 w-5" />
               </Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Pasar Desa</h4>
            <ul className="space-y-4 text-gray-500">
              <li className="hover:text-green-700 cursor-pointer transition-colors">Hasil Kebun</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Hasil Ternak</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Masakan Rumah</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Kerajinan Tangan</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Bantuan Warga</h4>
            <ul className="space-y-4 text-gray-500">
              <li className="hover:text-green-700 cursor-pointer transition-colors">Hubungi Ketua RW</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Cara Jual Hasil Bumi</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Aturan Jual Beli</li>
              <li className="hover:text-green-700 cursor-pointer transition-colors">Posko Bantuan</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Kantor Desa</h4>
            <ul className="space-y-4 text-gray-500">
              <li className="flex items-center gap-3">
                 <MapPin className="h-5 w-5 text-green-700" />
                 <span>Kantor Desa Buntu Beunta</span>
              </li>
              <li className="flex items-center gap-3">
                 <Clock className="h-5 w-5 text-green-700" />
                 <span>Setiap Hari: 06:00 - 18:00</span>
              </li>
              <li className="mt-6">
                 <p className="text-sm font-bold text-gray-900 mb-2">Info Pasar Desa</p>
                 <div className="flex gap-2">
                    <Input className="bg-gray-50" placeholder="Nomor WhatsApp" />
                    <Button className="bg-green-700 hover:bg-green-800">Daftar</Button>
                 </div>
              </li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© 2024 JBB – Jual Beli Buntu. Gotong Royong Warga Desa Buntu.</p>
          <div className="flex gap-6">
             <span className="hover:text-green-700 cursor-pointer">Aturan Desa</span>
             <span className="hover:text-green-700 cursor-pointer">Kebijakan Privasi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}