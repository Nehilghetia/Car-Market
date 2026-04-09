"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronRight, Heart, Share2, MapPin, Fuel, Gauge, Calendar, ShieldCheck, Box, MessageSquare, PhoneCall, Zap, Star, SlidersHorizontal, Loader2 } from "lucide-react"
import Image from "next/image"
import Navbar from "@/components/layout/Navbar"
import { cn } from "@/lib/utils"
import { MOCK_CARS } from "@/lib/data"
import { createClient } from "@/lib/supabase"
import BookingModal from "@/components/cars/BookingModal"
import ContactModal from "@/components/cars/ContactModal"
import BuyNowModal from "@/components/cars/BuyNowModal"
import EmiCalculatorModal from "@/components/cars/EmiCalculatorModal"
import { ShoppingCart, Calculator } from "lucide-react"

export default function CarDetails({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const [activeImage, setActiveImage] = useState(0)
    const [car, setCar] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
    const [isContactModalOpen, setIsContactModalOpen] = useState(false)
    const [isBuyModalOpen, setIsBuyModalOpen] = useState(false)
    const [isEmiModalOpen, setIsEmiModalOpen] = useState(false)
    const [contactTab, setContactTab] = useState<"chat" | "call">("chat")
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        // Use auth listener instead of getSession to avoid "Lock stolen" errors
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
            setUser(session?.user || null)
        })

        const fetchCar = async () => {

            // Check MOCK_CARS first for instant results
            const mockCar = MOCK_CARS.find(c => c.id === params.id)
            if (mockCar) {
                setCar({
                    ...mockCar,
                    engine: mockCar.make === "Tesla" ? "Tri-Motor" : "V8 Twin-Turbo",
                    hp: mockCar.make === "Tesla" ? 1020 : 650,
                    acceleration: mockCar.make === "Tesla" ? "1.99s (0-60)" : "3.2s (0-60)",
                    range: mockCar.make === "Tesla" ? "396 miles" : "450 miles",
                    description: `This ${mockCar.year} ${mockCar.make} ${mockCar.model} represents the pinnacle of automotive engineering.`,
                    city: mockCar.location || "San Francisco, CA",
                    seller: { name: "Marcus G.", rating: 4.8, verified: true, memberSince: "2021" },
                    images: mockCar.gallery || [mockCar.image]
                })
                setIsLoading(false)
            }

            // Still attempt to get live data or handle non-mock cars
            try {
                if (!mockCar) setIsLoading(true)

                const { data, error } = await supabase
                    .from('cars')
                    .select('*, profiles(full_name, avatar_url)')
                    .eq('id', params.id)
                    .single()

                if (data) {
                    setCar({
                        id: data.id,
                        make: data.make,
                        model: data.model,
                        year: data.year,
                        price: Number(data.price),
                        fuelType: data.fuel_type || "Petrol",
                        transmission: data.transmission || "Automatic",
                        mileage: data.mileage || 0,
                        images: data.images?.length > 0 ? data.images : ["/cars/placeholder.png"],
                        engine: data.make === "Tesla" ? "Tri-Motor" : "V8 Twin-Turbo",
                        hp: data.make === "Tesla" ? 1020 : 650,
                        acceleration: data.make === "Tesla" ? "1.99s (0-60)" : "3.2s (0-60)",
                        range: data.make === "Tesla" ? "396 miles" : "450 miles",
                        description: data.description || `This ${data.year} ${data.make} ${data.model} represents the pinnacle of automotive engineering with specialized performance and a handcrafted luxury interior.`,
                        city: data.city || "Mumbai",
                        status: data.status || "available",
                        vin: data.vin || "VIN-" + String(data.id).slice(0, 8).toUpperCase(),
                        seller: {
                            name: data.profiles?.full_name || "Premium Seller",
                            rating: 4.9,
                            verified: true,
                            memberSince: "2023",
                            avatar: data.profiles?.avatar_url
                        }
                    })
                }
            } catch (err) {
                console.error("Fetch Details Error:", err)
            } finally {
                setIsLoading(false)
            }
        }
        fetchCar()

        return () => subscription.unsubscribe()
    }, [params.id])

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val)
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
            </div>
        )
    }

    if (!car) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-6">
                <h1 className="text-4xl font-black italic uppercase">Vehicle Not Found</h1>
                <a href="/cars" className="px-8 py-4 bg-primary text-white rounded-full font-bold">Back to Inventory</a>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-12 pb-24">
            <Navbar />

            <BookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                carId={car.id}
                carName={`${car.make} ${car.model}`}
                userId={user?.id}
            />

            <ContactModal
                isOpen={isContactModalOpen}
                onClose={() => setIsContactModalOpen(false)}
                carName={`${car.make} ${car.model}`}
                sellerName={car.seller.name}
                sellerAvatar={car.seller.avatar}
                defaultTab={contactTab}
            />

            <BuyNowModal
                isOpen={isBuyModalOpen}
                onClose={() => setIsBuyModalOpen(false)}
                car={car}
                userId={user?.id}
            />

            <EmiCalculatorModal
                isOpen={isEmiModalOpen}
                onClose={() => setIsEmiModalOpen(false)}
                carPrice={car.price}
                carName={`${car.make} ${car.model}`}
            />

            {/* breadcrumb */}
            <div className="max-w-7xl mx-auto w-full px-6 pt-12 flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                <a href="/cars" className="hover:text-primary transition-colors">Inventory</a>
                <ChevronRight className="h-3 w-3" />
                <span className="text-foreground">{car.make} {car.model}</span>
            </div>

            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16">
                {/* Left: Gallery */}
                <div className="flex flex-col gap-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="aspect-[16/10] bg-secondary rounded-[3rem] overflow-hidden relative group shadow-2xl"
                    >
                        <div className="absolute top-6 left-6 z-10 bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4" />
                            DriveAI CERTAIN™
                        </div>

                        <Image
                            src={car.images[activeImage]}
                            alt={`${car.make} ${car.model}`}
                            fill
                            priority
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <button className="absolute top-6 right-6 z-10 p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-colors">
                            <Heart className="h-5 w-5" />
                        </button>
                    </motion.div>

                    {/* Thumbnails */}
                    <div className="grid grid-cols-4 gap-4">
                        {car.images.map((img: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setActiveImage(i)}
                                className={cn(
                                    "aspect-square rounded-2xl overflow-hidden bg-secondary border-2 transition-all relative group",
                                    activeImage === i ? "border-primary ring-4 ring-primary/10" : "border-transparent opacity-60 hover:opacity-100"
                                )}
                            >
                                <Image
                                    src={img}
                                    alt={`${car.make} preview ${i}`}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform"
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right: Info Section */}
                <div className="flex flex-col gap-10">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-3 text-primary">
                            <Zap className="h-5 w-5 fill-current" />
                            <span className="text-sm font-black uppercase tracking-[0.2em]">{car.year} NEW ARRIVAL</span>
                        </div>
                        <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-tight">
                            {car.make} <span className="text-primary italic">{car.model}</span>
                        </h1>
                        <div className="flex items-center gap-6 text-muted-foreground font-bold">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                {car.city}
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {car.mileage.toLocaleString()} KM
                            </div>
                        </div>
                    </div>

                    <div className="bg-secondary/30 rounded-[2.5rem] p-10 border border-secondary flex flex-wrap items-center justify-between gap-8 h-full">
                        <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Asking Price</span>
                            <div className="text-5xl font-black text-primary italic">
                                {formatCurrency(car.price)}
                            </div>
                            <button
                                onClick={() => setIsEmiModalOpen(true)}
                                className="flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-primary transition-colors group"
                            >
                                <Calculator className="h-3 w-3 text-primary group-hover:scale-110 transition-transform" />
                                Estimated EMI from {formatCurrency(Math.round(car.price / 120))}/mo
                            </button>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={async () => {
                                    const shareData = {
                                        title: `${car.make} ${car.model} | DriveAI`,
                                        text: `Check out this premium ${car.year} ${car.make} ${car.model} on DriveAI!`,
                                        url: window.location.href,
                                    };

                                    try {
                                        if (navigator.share) {
                                            await navigator.share(shareData);
                                        } else {
                                            await navigator.clipboard.writeText(window.location.href);
                                            alert("Link copied to clipboard! Share the matrix.");
                                        }
                                    } catch (err) {
                                        console.log("Share Protocol Error:", err);
                                    }
                                }}
                                title="Share Listing"
                                className="p-4 bg-background border rounded-2xl text-muted-foreground hover:text-primary transition-all hover:scale-110 active:scale-95 group relative"
                            >
                                <Share2 className="h-5 w-5" />
                                <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-black text-white text-[8px] font-black uppercase px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Share Link</span>
                            </button>
                        </div>

                    </div>

                    {/* Quick Specs */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-secondary/50 p-6 rounded-3xl border border-transparent hover:border-primary/20 transition-all flex items-center gap-4 group">
                            <div className="p-3 bg-white rounded-2xl group-hover:scale-110 transition-transform"><Fuel className="h-6 w-6 text-primary" /></div>
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Power</p>
                                <p className="font-black text-sm uppercase">{car.hp} HP</p>
                            </div>
                        </div>
                        <div className="bg-secondary/50 p-6 rounded-3xl border border-transparent hover:border-primary/20 transition-all flex items-center gap-4 group">
                            <div className="p-3 bg-white rounded-2xl group-hover:scale-110 transition-transform"><Gauge className="h-6 w-6 text-primary" /></div>
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Top Speed</p>
                                <p className="font-black text-sm uppercase">322 KM/H</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        {car.status === "sold" ? (
                            <div className="w-full bg-secondary/50 text-muted-foreground py-6 rounded-3xl font-black text-xl uppercase tracking-widest text-center border-2 border-dashed border-muted-foreground/20">
                                This Vehicle is Sold
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setIsBuyModalOpen(true)}
                                        className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-6 rounded-3xl font-black text-xl uppercase tracking-widest shadow-2xl shadow-primary/30 transition-all hover:translate-y-[-2px] active:scale-95 flex items-center justify-center gap-3"
                                    >
                                        <ShoppingCart className="h-6 w-6" />
                                        Buy Now
                                    </button>
                                    <button
                                        onClick={() => setIsBookingModalOpen(true)}
                                        className="w-full bg-secondary hover:bg-secondary/80 py-6 rounded-3xl font-black text-xl uppercase tracking-widest transition-all hover:translate-y-[-2px] active:scale-95"
                                    >
                                        Book Test Drive
                                    </button>
                                </div>
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => {
                                    setContactTab("chat")
                                    setIsContactModalOpen(true)
                                }}
                                className="bg-secondary hover:bg-secondary/80 py-5 rounded-3xl font-bold flex items-center justify-center gap-2 transition-all"
                            >
                                <MessageSquare className="h-5 w-5" /> Chat
                            </button>
                            <button
                                onClick={() => {
                                    setContactTab("call")
                                    setIsContactModalOpen(true)
                                }}
                                className="bg-secondary hover:bg-secondary/80 py-5 rounded-3xl font-bold flex items-center justify-center gap-2 transition-all"
                            >
                                <PhoneCall className="h-5 w-5" /> Call Seller
                            </button>
                        </div>
                    </div>

                    {/* Seller Card */}
                    <div className="bg-secondary/30 p-8 rounded-[2.5rem] border mt-4">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 bg-slate-300 rounded-2xl animate-pulse" />
                            <div className="flex-1">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <p className="font-black uppercase tracking-tighter">{car.seller.name}</p>
                                    <ShieldCheck className="h-4 w-4 text-primary" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex text-amber-500"><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" />< Star className="h-3 w-3 fill-current" /></div>
                                    <span className="text-[10px] font-bold uppercase text-muted-foreground">{car.seller.rating} Rating</span>
                                </div>
                            </div>
                            <div className="bg-white/80 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-primary border">VERIFIED</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Description Section */}
            <section className="max-w-7xl mx-auto w-full px-6 grid lg:grid-cols-2 gap-16 mt-12 bg-secondary/20 p-16 rounded-[4rem]">
                <div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8 flex items-center gap-2">
                        <Box className="h-6 w-6 text-primary" /> Vehicle <span className="text-primary italic">Description</span>
                    </h2>
                    <p className="text-muted-foreground leading-relaxed font-medium">
                        {car.description}
                    </p>
                </div>
                <div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8 flex items-center gap-2">
                        <SlidersHorizontal className="h-6 w-6 text-primary" /> Technical <span className="text-primary italic">Specifications</span>
                    </h2>
                    <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                        <div className="flex justify-between border-b pb-4">
                            <span className="text-xs font-bold text-slate-400 uppercase">Engine</span>
                            <span className="text-sm font-black uppercase">{car.engine}</span>
                        </div>
                        <div className="flex justify-between border-b pb-4">
                            <span className="text-xs font-bold text-slate-400 uppercase">Range</span>
                            <span className="text-sm font-black uppercase">{car.range}</span>
                        </div>
                        <div className="flex justify-between border-b pb-4">
                            <span className="text-xs font-bold text-slate-400 uppercase">Transmission</span>
                            <span className="text-sm font-black uppercase font-italic italic">Auto Direct</span>
                        </div>
                        <div className="flex justify-between border-b pb-4">
                            <span className="text-xs font-bold text-slate-400 uppercase">Acceleration</span>
                            <span className="text-sm font-black uppercase">{car.acceleration}</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

