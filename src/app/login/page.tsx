"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Mail, Lock, LogIn, ChevronRight, Car } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
        } else {
            router.push("/dashboard")
            router.refresh()
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden bg-background">
            {/* Background Decor */}
            <div className="absolute inset-0 z-[-1] opacity-30 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
                        <div className="bg-primary p-2.5 rounded-2xl group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
                            <Car className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter uppercase italic">DriveAI</span>
                    </Link>
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter">Welcome <span className="text-primary italic">Back</span></h1>
                    <p className="text-muted-foreground font-medium mt-2">Log in to manage your premium inventory.</p>
                </div>

                <div className="glass p-10 rounded-[3rem] border-2 border-white/20 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />

                    <form onSubmit={handleLogin} className="flex flex-col gap-6 relative z-10">
                        {error && (
                            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold p-4 rounded-2xl animate-pulse">
                                {error}
                            </div>
                        )}

                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl pl-14 pr-6 py-5 font-bold transition-all focus:ring-4 focus:ring-primary/5"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Password</label>
                                <Link href="/forgot" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Forgot?</Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl pl-14 pr-6 py-5 font-bold transition-all focus:ring-4 focus:ring-primary/5"
                                />
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="btn-premium bg-primary text-primary-foreground py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:translate-y-[-2px] flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? "Authenticating..." : (
                                <>
                                    Log In <LogIn className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center mt-10 text-sm font-bold text-muted-foreground">
                    Don't have an account? <Link href="/register" className="text-primary hover:underline font-black">Register Now →</Link>
                </p>
            </motion.div>
        </div>
    )
}
