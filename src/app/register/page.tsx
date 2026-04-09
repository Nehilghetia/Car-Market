"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { User, Mail, Lock, UserPlus, ChevronRight, Github, Car, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function RegisterPage() {
    const [fullName, setFullName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState<"buyer" | "seller">("buyer")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { data, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role,
                },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (signUpError) {
            setError(signUpError.message)
        } else {
            router.push("/login?message=Check your email to verify your account")
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden bg-background">
            {/* Background Decor */}
            <div className="absolute inset-0 z-[-1] opacity-30 pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg py-12"
            >
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
                        <div className="bg-primary p-2.5 rounded-2xl group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
                            <Car className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter uppercase italic">DriveAI</span>
                    </Link>
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter">Join the <span className="text-primary italic">Elite</span> Marketplace</h1>
                    <p className="text-muted-foreground font-medium mt-2">Create your premium account to buy or sell smarter.</p>
                </div>

                <div className="glass p-10 rounded-[3rem] border-2 border-white/20 shadow-2xl relative overflow-hidden">
                    <form onSubmit={handleRegister} className="flex flex-col gap-8 relative z-10">
                        {error && (
                            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold p-4 rounded-2xl animate-pulse">
                                {error}
                            </div>
                        )}

                        {/* Role Selection */}
                        <div className="flex p-2 bg-secondary/50 rounded-2xl gap-2 shadow-inner">
                            <button
                                type="button"
                                onClick={() => setRole("buyer")}
                                className={cn(
                                    "flex-1 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
                                    role === "buyer" ? "bg-white dark:bg-black shadow-lg shadow-primary/10 text-primary" : "text-muted-foreground"
                                )}
                            >
                                I want to BUY
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole("seller")}
                                className={cn(
                                    "flex-1 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
                                    role === "seller" ? "bg-white dark:bg-black shadow-lg shadow-primary/10 text-primary" : "text-muted-foreground"
                                )}
                            >
                                I want to SELL
                            </button>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Nehil Ghetia"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl pl-14 pr-6 py-5 font-bold transition-all focus:ring-4 focus:ring-primary/5"
                                    />
                                </div>
                            </div>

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
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Create Password</label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="password"
                                    required
                                    placeholder="At least 6 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl pl-14 pr-6 py-5 font-bold transition-all focus:ring-4 focus:ring-primary/5"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-1 text-muted-foreground">
                            <ShieldCheck className="h-5 w-5 text-green-500" />
                            <p className="text-[11px] font-medium leading-tight">By registering, you agree to DriveAI's Premium Terms of Service and AI Scanning License.</p>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="btn-premium bg-primary text-primary-foreground py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:translate-y-[-2px] flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? "Initializing..." : (
                                <>
                                    Register Account <UserPlus className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center mt-10 text-sm font-bold text-muted-foreground">
                    Already a member? <Link href="/login" className="text-primary hover:underline font-black">Login to Account →</Link>
                </p>
            </motion.div>
        </div>
    )
}

