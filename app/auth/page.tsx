"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { 
  ShoppingBag, 
  Loader2, 
  Mail, 
  Lock, 
  User, 
  ShieldCheck, 
  ArrowLeft,
  Store,
  Truck,
  UserCircle
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function AuthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as string;

    try {
      const { data, error } = await signUp.email({
        name,
        email,
        password,
      });

      if (error) {
        toast.error(error.message);
      } else {
        await fetch('/api/profile', {
            method: 'PATCH',
            body: JSON.stringify({ role }),
        });
        toast.success("Akun berhasil dibuat!");
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error("Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const { data, error } = await signIn.email({
        email,
        password,
      });

      if (error) {
        toast.error(error.message || "Email atau password salah");
      } else {
        toast.success("Berhasil masuk!");
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error("Gagal masuk");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      console.log('Memulai Google Sign-In dengan baseURL:', process.env.NEXT_PUBLIC_APP_URL);
      await signIn.social({
        provider: "google",
        callbackURL: "/auth/role-selection",
      });
    } catch (err) {
      console.error('Error saat Google Sign-In:', err);
      toast.error("Gagal masuk dengan Google");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Side - Image/Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-green-700 overflow-hidden">
        <div className="absolute inset-0 z-10 bg-black/40" />
        <Image
          src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4MzQ0MDd8MHwxfHNlYXJjaHwxfHx2aWxsYWdlJTIwZmFybSUyMGZhcm1lcnMlMjBpbmRvbmVzaWF8ZW58MHwwfHx8MTc2ODkzNDQ5NXww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Desa Buntu background"
          fill
          className="object-cover"
          priority
        />
        
        <div className="relative z-20 flex flex-col justify-between p-12 text-white h-full w-full">
          <div>
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-white p-2 rounded-xl">
                <ShoppingBag className="h-8 w-8 text-green-700" />
              </div>
              <span className="text-3xl font-bold">JBB</span>
              <span className="text-xl font-light">Jual Beli Buntu</span>
            </Link>
          </div>

          <div className="max-w-md">
            <h1 className="text-5xl font-extrabold leading-tight mb-6">
              Mari Kita Majukan Desa Buntu Bersama.
            </h1>
            <p className="text-xl text-green-50">
              Pasar digital gotong royong warga Desa Buntu. Jual beli hasil bumi dengan suasana kekeluargaan.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
            <div className="bg-green-500 p-3 rounded-full">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-semibold">Gotong Royong Warga Desa</p>
              <p className="text-sm text-green-100">Setiap transaksi membantu kemajuan desa kita bersama.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Forms */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-20 overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex justify-center mb-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-green-700 p-2 rounded-lg">
                <ShoppingBag className="h-8 w-8 text-white" />
              </div>
              <span className="text-2xl font-bold text-green-700">JBB</span>
              <span className="text-sm text-green-600">Jual Beli Buntu</span>
            </Link>
          </div>

          <div className="space-y-2">
            <Link 
              href="/" 
              className="inline-flex items-center text-sm text-gray-500 hover:text-green-700 transition-colors mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Kembali ke Beranda
            </Link>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Selamat Datang Kembali</h2>
            <p className="text-gray-500">Silakan masuk atau daftar untuk melanjutkan pengalaman belanja Anda.</p>
          </div>

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-gray-100 rounded-xl">
              <TabsTrigger 
                value="signin" 
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-green-700 font-medium"
              >
                Masuk
              </TabsTrigger>
              <TabsTrigger 
                value="signup" 
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-green-700 font-medium"
              >
                Daftar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="space-y-4">
              <form onSubmit={handleSignIn} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="text-sm font-semibold text-gray-700">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      id="signin-email" 
                      name="email" 
                      type="email" 
                      placeholder="contoh@email.com" 
                      className="pl-10 h-12 border-gray-200 focus:border-green-700 focus:ring-green-700 rounded-xl"
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="signin-password" className="text-sm font-semibold text-gray-700">Password</Label>
                    <Link href="#" className="text-xs font-medium text-green-700 hover:underline">Lupa password?</Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      id="signin-password" 
                      name="password" 
                      type="password" 
                      placeholder="••••••••" 
                      className="pl-10 h-12 border-gray-200 focus:border-green-700 focus:ring-green-700 rounded-xl"
                      required 
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl shadow-lg shadow-green-700/20 transition-all active:scale-[0.98]" 
                  disabled={loading}
                >
                  {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Masuk Sekarang"}
                </Button>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Atau masuk dengan</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-12 border-gray-200 hover:border-gray-300 hover:bg-gray-50 font-medium rounded-xl transition-all active:scale-[0.98]"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  ) : (
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  )}
                  Masuk dengan Google
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4">
              <form onSubmit={handleSignUp} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signup-name" className="text-sm font-semibold text-gray-700">Nama Lengkap</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      id="signup-name" 
                      name="name" 
                      type="text" 
                      placeholder="John Doe" 
                      className="pl-10 h-12 border-gray-200 focus:border-green-700 focus:ring-green-700 rounded-xl"
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm font-semibold text-gray-700">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      id="signup-email" 
                      name="email" 
                      type="email" 
                      placeholder="contoh@email.com" 
                      className="pl-10 h-12 border-gray-200 focus:border-green-700 focus:ring-green-700 rounded-xl"
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-semibold text-gray-700">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      id="signup-password" 
                      name="password" 
                      type="password" 
                      placeholder="Minimal 8 karakter" 
                      className="pl-10 h-12 border-gray-200 focus:border-green-700 focus:ring-green-700 rounded-xl"
                      required 
                      minLength={8} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 mb-3 block">Daftar Sebagai</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer hover:border-green-700 hover:bg-green-50 transition-all peer-checked:border-green-700 peer-checked:bg-green-50 [&:has(input:checked)]:border-green-700 [&:has(input:checked)]:bg-green-50">
                      <input type="radio" name="role" value="buyer" className="sr-only" defaultChecked />
                      <UserCircle className="h-6 w-6 mb-2 text-gray-500" />
                      <span className="text-xs font-bold text-gray-700">Pembeli</span>
                    </label>
                    <label className="relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer hover:border-green-700 hover:bg-green-50 transition-all [&:has(input:checked)]:border-green-700 [&:has(input:checked)]:bg-green-50">
                      <input type="radio" name="role" value="seller" className="sr-only" />
                      <Store className="h-6 w-6 mb-2 text-gray-500" />
                      <span className="text-xs font-bold text-gray-700">Penjual</span>
                    </label>
                    <label className="relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer hover:border-green-700 hover:bg-green-50 transition-all [&:has(input:checked)]:border-green-700 [&:has(input:checked)]:bg-green-50">
                      <input type="radio" name="role" value="courier" className="sr-only" />
                      <Truck className="h-6 w-6 mb-2 text-gray-500" />
                      <span className="text-xs font-bold text-gray-700">Kurir</span>
                    </label>
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl shadow-lg shadow-green-700/20 transition-all active:scale-[0.98]" 
                  disabled={loading}
                >
                  {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Buat Akun Warga"}
                </Button>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Atau daftar dengan</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-12 border-gray-200 hover:border-gray-300 hover:bg-gray-50 font-medium rounded-xl transition-all active:scale-[0.98]"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  ) : (
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  )}
                  Daftar dengan Google
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="pt-6 border-t border-gray-100 text-center">
             <p className="text-xs text-gray-400">
                 Dengan melanjutkan, Anda menyetujui <Link href="#" className="underline">Aturan Desa</Link> dan <Link href="#" className="underline">Kebijakan Privasi</Link> JBB.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
