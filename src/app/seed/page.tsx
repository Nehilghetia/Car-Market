"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase"
import { motion } from "framer-motion"
import { Zap, CheckCircle2, Loader2, Sparkles } from "lucide-react"

const MOCK_FLEET = [
    {
        make: "Ferrari",
        model: "SF90 Stradale",
        year: 2024,
        price: 75000000,
        fuel_type: "Hybrid",
        transmission: "Automatic",
        mileage: 50,
        city: "Mumbai",
        images: ["https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Lamborghini",
        model: "Revuelto",
        year: 2023,
        price: 89000000,
        fuel_type: "Hybrid",
        transmission: "Automatic",
        mileage: 12,
        city: "Delhi",
        images: ["https://images.unsplash.com/photo-1525609004556-c46c7d6cf0a3?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Tesla",
        model: "Model S Plaid",
        year: 2024,
        price: 18000000,
        fuel_type: "Electric",
        transmission: "Automatic",
        mileage: 0,
        city: "Bangalore",
        images: ["https://images.unsplash.com/photo-1571127236794-81c0bbfe1ce3?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "BMW",
        model: "M4 Competition",
        year: 2023,
        price: 15500000,
        fuel_type: "Petrol",
        transmission: "Automatic",
        mileage: 2500,
        city: "Mumbai",
        images: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Audi",
        model: "RS e-tron GT",
        year: 2024,
        price: 19500000,
        fuel_type: "Electric",
        transmission: "Automatic",
        mileage: 105,
        city: "Chandigarh",
        images: ["https://images.unsplash.com/photo-1614200187524-dc4b8423f66a?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Mercedes-AMG",
        model: "G 63",
        year: 2023,
        price: 33000000,
        fuel_type: "Petrol",
        transmission: "Automatic",
        mileage: 5400,
        city: "Kolkata",
        images: ["https://images.unsplash.com/photo-1520031444948-3cc5e2cadead?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Porsche",
        model: "911 GT3 RS",
        year: 2024,
        price: 36500000,
        fuel_type: "Petrol",
        transmission: "Automatic",
        mileage: 15,
        city: "Hyderabad",
        images: ["https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200"]
    },
    {
        make: "Rollst Royce",
        model: "Spectre",
        year: 2024,
        price: 75000000,
        fuel_type: "Electric",
        transmission: "Automatic",
        mileage: 5,
        city: "Delhi",
        images: ["https://images.unsplash.com/photo-1631215162817-4860ccca6006?auto=format&fit=crop&q=80&w=1200"]
    }
]

export default function SeedPage() {
    const supabase = createClient()
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")

    const seedInventory = async () => {
        setStatus("loading")
        try {
            const { data: { user } } = await supabase.auth.getUser()

            const fleetWithSeller = MOCK_FLEET.map(car => ({
                ...car,
                seller_id: user?.id || null,
                is_published: true
            }))

            const { error } = await supabase.from('cars').insert(fleetWithSeller)
            if (error) throw error

            setStatus("success")
        } catch (error) {
            console.error("Seed Error:", error)
            setStatus("error")
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
            <div className="max-w-md w-full bg-card border-2 border-primary/20 rounded-[3rem] p-12 text-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-40 w-40" /></div>

                <div className="w-20 h-20 bg-primary/10 rounded-3xl mx-auto mb-8 flex items-center justify-center text-primary border-2 border-primary/20">
                    <Sparkles className="h-10 w-10" />
                </div>

                <h1 className="text-3xl font-black italic uppercase tracking-tighter mb-4">Inventory <span className="text-primary italic">Matrix</span></h1>
                <p className="text-muted-foreground mb-10 text-sm font-medium">Click below to populate your marketplace with a curated selection of exotic supercars.</p>

                {status === "idle" && (
                    <button
                        onClick={seedInventory}
                        className="w-full bg-primary text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all"
                    >
                        Synchronize Fleet
                    </button>
                )}

                {status === "loading" && (
                    <div className="flex flex-col items-center gap-4 text-primary">
                        <Loader2 className="h-12 w-12 animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-widest">Injecting Automotive Data...</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="flex flex-col items-center gap-4 text-green-500">
                        <CheckCircle2 className="h-12 w-12" />
                        <p className="text-[10px] font-black uppercase tracking-widest">Successly Synchronized!</p>
                        <a href="/cars" className="mt-4 text-xs font-black uppercase underline tracking-widest text-primary">View Marketplace</a>
                    </div>
                )}

                {status === "error" && (
                    <p className="text-destructive font-black uppercase text-[10px]">Error: Matrix Synchronization Failed</p>
                )}
            </div>
        </div>
    )
}
