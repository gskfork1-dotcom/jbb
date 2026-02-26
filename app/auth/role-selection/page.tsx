"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { 
  ShoppingBag, 
  Loader2, 
  UserCircle, 
  Store,
  Truck,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

export default function RoleSelectionPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("buyer");

  useEffect(() => {
    // If user is not authenticated, redirect to auth page
    if (!isPending && !session) {
      router.push("/auth");
      return;
    }

    // If user already has a role, redirect to dashboard
    if (session?.user?.role) {
      router.push("/dashboard");
      return;
    }
  }, [session, isPending, router]);

  const handleRoleSelection = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: selectedRole }),
      });

      if (response.ok) {
        toast.success("Role berhasil diset!");
        router.push("/dashboard");
      } else {
        toast.error("Gagal menyimpan role");
      }
    } catch (err) {
      toast.error("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 text-orange-600 mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Side - Image/Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-orange-600 overflow-hidden">
        <div className="absolute inset-0 z-10 bg-black/40" />
        <div className="relative z-20 flex flex-col justify-between p-12 text-white h-full w-full">
          <div>
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-white p-2 rounded-xl">
                <ShoppingBag className="h-8 w-8 text-orange-600" />
              </div>
              <span className="text-3xl font-bold">UMKM Kita</span>
            </Link>
          </div>

          <div className="max-w-md">
            <h1 className="text-5xl font-extrabold leading-tight mb-6">
              Lengkapi Profil Anda
            </h1>
            <p className="text-xl text-gray-200">
              Pilih peran Anda untuk memulai pengalaman berbelanja yang tepat di platform UMKM Kita.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
            <div className="bg-orange-500 p-3 rounded-full">
              <UserCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-semibold">Selamat Datang, {session?.user?.name}!</p>
              <p className="text-sm text-gray-300">Satu langkah lagi untuk memulai.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Role Selection */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-20 overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex justify-center mb-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-orange-600 p-2 rounded-lg">
                <ShoppingBag className="h-8 w-8 text-white" />
              </div>
              <span className="text-2xl font-bold text-orange-600">UMKM Kita</span>
            </Link>
          </div>

          <div className="space-y-2">
            <Link 
              href="/auth" 
              className="inline-flex items-center text-sm text-gray-500 hover:text-orange-600 transition-colors mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Kembali
            </Link>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Pilih Peran Anda</h2>
            <p className="text-gray-500">Sebagai apa Anda ingin bergabung dengan UMKM Kita?</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 mb-3 block">Pilih Peran</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label 
                  className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedRole === 'buyer' 
                      ? 'border-orange-600 bg-orange-50' 
                      : 'border-gray-200 hover:border-orange-500 hover:bg-orange-50'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="buyer" 
                    className="sr-only" 
                    checked={selectedRole === 'buyer'}
                    onChange={() => setSelectedRole('buyer')}
                  />
                  <UserCircle className={`h-6 w-6 mb-2 ${selectedRole === 'buyer' ? 'text-orange-600' : 'text-gray-500'}`} />
                  <span className={`text-xs font-bold ${selectedRole === 'buyer' ? 'text-orange-600' : 'text-gray-700'}`}>Pembeli</span>
                </label>
                <label 
                  className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedRole === 'seller' 
                      ? 'border-orange-600 bg-orange-50' 
                      : 'border-gray-200 hover:border-orange-500 hover:bg-orange-50'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="seller" 
                    className="sr-only" 
                    checked={selectedRole === 'seller'}
                    onChange={() => setSelectedRole('seller')}
                  />
                  <Store className={`h-6 w-6 mb-2 ${selectedRole === 'seller' ? 'text-orange-600' : 'text-gray-500'}`} />
                  <span className={`text-xs font-bold ${selectedRole === 'seller' ? 'text-orange-600' : 'text-gray-700'}`}>Penjual</span>
                </label>
                <label 
                  className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedRole === 'courier' 
                      ? 'border-orange-600 bg-orange-50' 
                      : 'border-gray-200 hover:border-orange-500 hover:bg-orange-50'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="courier" 
                    className="sr-only" 
                    checked={selectedRole === 'courier'}
                    onChange={() => setSelectedRole('courier')}
                  />
                  <Truck className={`h-6 w-6 mb-2 ${selectedRole === 'courier' ? 'text-orange-600' : 'text-gray-500'}`} />
                  <span className={`text-xs font-bold ${selectedRole === 'courier' ? 'text-orange-600' : 'text-gray-700'}`}>Kurir</span>
                </label>
              </div>
            </div>

            <Button 
              type="button" 
              className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-600/20 transition-all active:scale-[0.98]" 
              onClick={handleRoleSelection}
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Lanjutkan ke Dashboard"}
            </Button>
          </div>

          <div className="pt-6 border-t border-gray-100 text-center">
             <p className="text-xs text-gray-400">
                Dengan melanjutkan, Anda menyetujui <Link href="#" className="underline">Ketentuan Layanan</Link> dan <Link href="#" className="underline">Kebijakan Privasi</Link> UMKM Kita.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}