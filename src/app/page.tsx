"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, ChevronRight, BarChart3, Camera, ShieldCheck, Zap } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"

const CAR_SUGGESTIONS = [
    "Tesla Model S", "Tesla Model 3", "BMW M4 Competition", "Audi RS e-tron GT",
    "Porsche 911 Carrera S", "Mercedes-Benz EQS", "Lexus LC 500", "Lamborghini Revuelto",
    "Ferrari SF90", "McLaren 750S", "Range Rover SV", "BMW M5", "Audi R8", "Porsche Taycan"
]

export default function Home() {
    const router = useRouter()

    const handleSearch = () => {
        router.push(`/cars`)
    }

    return (
        <div className="flex flex-col gap-20 pb-20 relative">
            {/* Background Decor */}
            <div className="fixed inset-0 z-[-1] opacity-40 dark:opacity-20 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[150px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[150px]" />
                <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[bottom_center]" />
            </div>

            {/* Hero Section */}
            <section className="relative px-6 py-20 lg:py-32">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
                    <div className="flex-1 text-center lg:text-left">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black mb-8 tracking-widest uppercase"
                        >
                            <Zap className="h-3.5 w-3.5 fill-current" />
                            <span>THE FUTURE OF CAR TRADING</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="text-6xl lg:text-8xl font-black tracking-tighter mb-8 leading-[0.9]"
                        >
                            Drive the <br /> <span className="gradient-text italic">Intelligence.</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-lg lg:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto lg:mx-0 font-medium"
                        >
                            The premier automotive marketplace for high-performance vehicles. List your car in the global fleet matrix and connect with elite verified buyers instantly.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6"
                        >
                            <Link
                                href="/cars"
                                className="btn-premium bg-primary text-primary-foreground w-full sm:w-auto flex items-center justify-center gap-2 group"
                            >
                                Explore Inventory
                                <ChevronRight className="group-hover:translate-x-1 transition-transform h-5 w-5" />
                            </Link>
                            <Link
                                href="/sell"
                                className="btn-premium bg-secondary text-foreground w-full sm:w-auto flex items-center justify-center border border-border/50"
                            >
                                List Your Vehicle
                            </Link>
                        </motion.div>

                        {/* Stats / Trust */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.8 }}
                            className="mt-16 flex flex-wrap justify-center lg:justify-start gap-12"
                        >
                            <div className="flex flex-col items-center lg:items-start">
                                <span className="text-3xl font-black italic">24k+</span>
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Cars Sold</span>
                            </div>
                            <div className="h-10 w-[1px] bg-border/50 hidden sm:block" />
                            <div className="flex flex-col items-center lg:items-start">
                                <span className="text-3xl font-black italic text-primary">0.1s</span>
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Scan Speed</span>
                            </div>
                            <div className="h-10 w-[1px] bg-border/50 hidden sm:block" />
                            <div className="flex flex-col items-center lg:items-start">
                                <span className="text-3xl font-black italic">140k+</span>
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Happy Users</span>
                            </div>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 50, rotate: 5 }}
                        animate={{ opacity: 1, x: 0, rotate: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="flex-1 relative w-full max-w-[600px] animate-float"
                    >
                        <div className="relative group perspective-1000">
                            <div className="absolute inset-x-0 -bottom-10 h-20 bg-primary/20 blur-[100px] rounded-[100%] scale-75" />
                            {/* Premium Card for Image */}
                            <div className="relative aspect-[16/10] glass rounded-[3rem] overflow-hidden shadow-2xl border-2 border-white/20 p-4">
                                <div className="w-full h-full rounded-[2.5rem] bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center overflow-hidden relative">
                                    <Image
                                        src="/images/hero-car.png"
                                        alt="AI Premium Render"
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                                        priority
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                                </div>
                            </div>

                            {/* Float Tags */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute -top-6 -right-6 glass p-4 rounded-3xl shadow-xl border border-white/20 z-20"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-500/10 rounded-xl text-green-500"><ShieldCheck className="h-5 w-5" /></div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Verified</p>
                                        <p className="text-xs font-bold">Inspection Pass</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </section>


            {/* Featured Brands Horizontal Scroll */}
            <section className="max-w-7xl mx-auto w-full px-6 mt-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter">Premium <span className="text-primary italic">Partners</span></h2>
                    <Link href="/cars" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">All Brands →</Link>
                </div>
                <div className="flex overflow-x-auto gap-8 pb-8 no-scrollbar">
                    {["Tesla", "BMW", "Audi", "Mercedes", "Porsche", "Lexus", "Bentley", "Lamborghini"].map((brand) => (
                        <Link
                            key={brand}
                            href={`/cars?q=${brand.toLowerCase()}`}
                            className="flex-shrink-0 group cursor-pointer"
                        >
                            <div className="w-24 h-24 glass rounded-3xl flex items-center justify-center mb-3 transition-all duration-500 border-2 border-border/10 group-hover:bg-primary group-hover:border-primary group-hover:-rotate-6 group-hover:scale-110 shadow-lg group-hover:shadow-primary/30">
                                <span className="font-black text-2xl group-hover:text-primary-foreground transition-all italic tracking-tighter">{brand[0]}</span>
                            </div>
                            <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] opacity-40 group-hover:opacity-100 group-hover:text-primary transition-all">{brand}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Premium Listing CTA */}
            <section className="max-w-7xl mx-auto w-full px-6 my-20">
                <div className="bg-slate-900 dark:bg-primary/20 rounded-[4rem] p-16 lg:p-24 relative overflow-hidden group border-2 border-primary/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
                    <div className="relative z-10 text-center flex flex-col items-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-primary/10 backdrop-blur-md text-primary text-[10px] font-black tracking-[0.3em] mb-8 uppercase border border-primary/20">
                            Global Marketplace
                        </div>
                        <h2 className="text-5xl lg:text-8xl font-black tracking-tighter text-white mb-8 leading-[0.9] uppercase italic max-w-4xl">
                            Turn your car <br /> into <span className="text-primary italic">Absolute Value.</span>
                        </h2>
                        <p className="text-xl text-white/50 mb-12 max-w-xl font-medium">
                            Reach elite buyers directly through our streamlined inventory matrix. List your vehicle in minutes and get the price it deserves.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-md">
                            <Link href="/sell" className="flex-1 bg-white text-black btn-premium hover:scale-105 transition-all py-6 rounded-[2rem] font-black uppercase text-xs tracking-[0.2em] shadow-xl text-center">
                                Start Your Listing
                            </Link>
                            <Link href="/cars" className="flex-1 border-2 border-white/20 text-white btn-premium hover:bg-white/10 py-6 rounded-[2rem] font-black uppercase text-xs tracking-[0.2em] transition-all text-center">
                                View Fleet
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
