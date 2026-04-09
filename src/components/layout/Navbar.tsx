"use client"

import Link from "next/link"
import { Search, Car, User, Heart, Menu, Box, LogOut, LayoutDashboard } from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import Image from "next/image"

export default function Navbar() {
    const supabase = createClient()
    const [isScrolled, setIsScrolled] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20)
        }
        window.addEventListener("scroll", handleScroll)

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
            setUser(session?.user ?? null)
        })

        return () => {
            window.removeEventListener("scroll", handleScroll)
            subscription.unsubscribe()
        }
    }, [])


    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
                isScrolled ? "bg-background/80 backdrop-blur-md shadow-sm border-b border-border/10" : "bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="bg-primary p-2 rounded-lg group-hover:rotate-12 transition-transform">
                        <Car className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-bold tracking-tighter italic">DriveAI</span>
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center gap-8 text-xs font-black uppercase tracking-widest">
                    <Link href="/cars" className="hover:text-primary transition-colors">
                        Buy Cars
                    </Link>
                    <Link href="/sell" className="hover:text-primary transition-colors">
                        Sell Your Car
                    </Link>
                    <Link href="/about" className="hover:text-primary transition-colors">
                        About
                    </Link>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-4">

                    {user ? (
                        <div className="relative group">
                            <button className="flex items-center gap-2 bg-secondary/50 p-1 pr-4 rounded-full border border-border/10 hover:bg-secondary transition-all">
                                <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden border border-primary/20">
                                    {user?.user_metadata?.avatar_url ? (
                                        <Image src={user.user_metadata.avatar_url} alt="Profile" width={32} height={32} className="object-cover" />
                                    ) : (
                                        <User className="h-4 w-4 text-primary" />
                                    )}
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline-block">
                                    {user?.user_metadata?.full_name?.split(' ')[0] || 'User'}
                                </span>
                            </button>

                            <div className="absolute top-full right-0 mt-2 w-48 bg-background/80 backdrop-blur-xl border border-border/10 rounded-2xl shadow-2xl scale-0 group-hover:scale-100 transition-all origin-top-right p-2 flex flex-col gap-1 z-[60]">
                                <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 hover:bg-primary/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                                </Link>
                                <button
                                    onClick={() => supabase.auth.signOut()}
                                    className="flex items-center gap-3 px-4 py-3 hover:bg-destructive/10 text-destructive rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                >
                                    <LogOut className="h-4 w-4" /> Log Out
                                </button>
                            </div>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-border/50 hover:bg-secondary px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105"
                        >
                            <User className="h-4 w-4 text-primary" />
                            Sign In
                        </Link>
                    )}

                    <Link
                        href="/sell"
                        className="hidden sm:flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/20 transition-all hover:translate-y-[-2px]"
                    >
                        Sell Now
                    </Link>

                    <button className="md:hidden p-2 hover:bg-secondary rounded-lg">
                        <Menu className="h-6 w-6" />
                    </button>
                </div>
            </div>
        </nav>
    )
}
