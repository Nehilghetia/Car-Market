"use client"

import { useState, useEffect } from "react"
import { Heart, Fuel, Gauge, Calendar, ShieldCheck, ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface CarCardProps {
    id: string
    make: string
    model: string
    year: number
    price: number
    fuelType: string
    transmission: string
    mileage: number
    image?: string
    isFeatured?: boolean
    view?: "grid" | "list"
    location?: string
    status?: string
}

export default function CarCard({
    id,
    make,
    model,
    year,
    price,
    fuelType,
    transmission,
    mileage,
    image,
    isFeatured,
    view = "grid",
    location,
    status
}: CarCardProps) {
    const sanitizeImageUrl = (url?: string) => {
        if (!url) return "/cars/placeholder.png"
        // Convert Unsplash photo page URLs to direct image URLs
        if (url.includes("unsplash.com/photos/")) {
            const id = url.split("/").pop()
            if (id) return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=1200`
        }
        return url
    }

    const [imgSrc, setImgSrc] = useState(sanitizeImageUrl(image))

    useEffect(() => {
        setImgSrc(sanitizeImageUrl(image))
    }, [image])

    return (
        <motion.div
            whileHover={{ y: view === "grid" ? -8 : 0, scale: view === "list" ? 1.01 : 1 }}
            className={cn(
                "group bg-card border rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 relative",
                view === "list" ? "flex flex-col md:flex-row h-auto md:h-80" : "flex flex-col"
            )}
        >
            {isFeatured && !status && (
                <div className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-xl">
                    <ShieldCheck className="h-3.5 w-3.5 fill-current" />
                    CERTIFIED
                </div>
            )}

            {status === "sold" && (
                <div className="absolute top-4 left-4 z-10 bg-destructive text-destructive-foreground px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-xl">
                    SOLD
                </div>
            )}


            {/* Image Section */}
            <Link
                href={`/cars/${id}`}
                className={cn(
                    "relative overflow-hidden bg-secondary/30",
                    view === "list" ? "w-full md:w-80 h-64 md:h-full flex-shrink-0" : "aspect-[16/10]"
                )}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent z-10" />
                {imgSrc && imgSrc !== "/cars/placeholder.png" ? (
                    <Image
                        src={imgSrc}
                        alt={`${make} ${model}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-1000"
                        onError={() => setImgSrc("/cars/rover.png")}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="absolute inset-0 bg-secondary flex flex-col items-center justify-center text-muted-foreground gap-4">
                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black italic text-2xl border-2 border-primary/20">
                            {make.charAt(0)}{model.charAt(0)}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Visual Matrix Syncing...</span>
                    </div>
                )}

            </Link>

            {/* Content Section */}
            <div className={cn(
                "p-8 flex flex-col flex-1",
                view === "list" ? "md:px-10 py-6" : "h-full"
            )}>
                <div className="flex-1 flex flex-col">
                    {/* Header Info */}
                    <div className={cn(
                        "flex flex-col gap-2 mb-4",
                        view === "grid" ? "min-h-[160px]" : "min-h-0"
                    )}>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{year} MODEL</span>
                            {location && <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">• {location}</span>}
                        </div>

                        <h3 className={cn(
                            "font-black uppercase italic tracking-tighter leading-none group-hover:text-primary transition-colors line-clamp-2",
                            view === "grid" ? "text-3xl h-[60px]" : "text-4xl"
                        )}>
                            {make} <span className="text-primary italic">{model}</span>
                        </h3>

                        <div className="mt-2 flex flex-col pt-2 overflow-hidden gap-1">
                            <div className="flex justify-between items-center pr-2">
                                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground italic">Market List Price</p>
                                <span className="text-[8px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded leading-none">
                                    Ex-Showroom
                                </span>
                            </div>
                            <p className={cn(
                                "font-black text-slate-800 dark:text-slate-100 italic tracking-tight truncate",
                                view === "grid" ? "text-3xl" : "text-4xl"
                            )}>
                                ₹{price > 0 ? price.toLocaleString() : "TBA"}
                            </p>
                        </div>
                    </div>

                    {/* Specs Grid */}
                    <div className={cn(
                        "grid grid-cols-3 gap-1 py-4 border-y border-border/30",
                        view === "grid" ? "mt-auto" : "mt-2"
                    )}>
                        <div className="flex flex-col items-center gap-1.5 py-1">
                            <Fuel className="h-4 w-4 text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground">{fuelType || "Petrol"}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 py-1 border-x border-border/20">
                            <Gauge className="h-4 w-4 text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground">{mileage > 0 ? `${mileage.toLocaleString()} KM` : "NEW"}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 py-1">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground">{transmission || "AUTO"}</span>
                        </div>
                    </div>
                </div>

                <div className={cn(
                    "flex items-center gap-4",
                    view === "grid" ? "mt-8" : "mt-4"
                )}>
                    <Link
                        href={`/cars/${id}`}
                        className="flex-1 flex items-center justify-center bg-primary text-primary-foreground py-4 rounded-[1.8rem] font-black text-[12px] uppercase tracking-widest shadow-xl shadow-primary/20 hover:translate-y-[-3px] active:translate-y-0 transition-all group/btn"
                    >
                        View Details
                        <ChevronRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>

        </motion.div>
    )
}
