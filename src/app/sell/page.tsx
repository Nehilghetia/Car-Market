"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, Zap, FileText, CheckCircle2, AlertCircle, UploadCloud, MapPin, DollarSign, Fuel, Gauge, Calendar, ShieldCheck, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function SellCar() {
    const router = useRouter()
    const supabase = createClient()
    const [mode, setMode] = useState<"manual" | "ai">("ai")
    const [isScanning, setIsScanning] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [scanResult, setScanResult] = useState<any>(null)
    const [vinInput, setVinInput] = useState("")
    const [isSuccess, setIsSuccess] = useState(false)

    // Manual Form State
    const [manualForm, setManualForm] = useState({
        make: "",
        model: "",
        year: new Date().getFullYear(),
        price: "",
        fuelType: "Petrol",
        mileage: "",
        city: "",
        transmission: "Automatic",
        imageUrl: ""
    })

    const startScan = async (vin?: string) => {
        const targetVin = vin || vinInput
        if (!targetVin && !vin) {
            setIsScanning(true)
            setTimeout(() => {
                setIsScanning(false)
                setScanResult({
                    make: "Tesla",
                    model: "Model 3 Performance",
                    year: 2022,
                    vin: "5YJ3E1EB...",
                    mileage: 15400,
                    suggestedPrice: {
                        min: 2500000,
                        recommended: 2850000,
                        max: 3200000,
                        confidence: 0.94
                    }
                })
            }, 3000)
            return
        }

        setIsScanning(true)
        try {
            const response = await fetch('/api/carsxe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vin: targetVin, mileage: 15000 })
            })
            const data = await response.json()
            setIsScanning(false)

            if (data.specs) {
                const specs = data.specs.attributes || data.specs
                const market = data.marketValue?.success ? data.marketValue : null
                const usdToInr = 83
                const basePrice = market ? market.retail : (specs.msrp || 45000)

                setScanResult({
                    make: specs.make || "Unknown",
                    model: specs.model || "Unknown",
                    year: specs.year || 2023,
                    vin: targetVin,
                    mileage: 15000,
                    suggestedPrice: {
                        min: Math.round(basePrice * 0.9 * usdToInr),
                        recommended: Math.round(basePrice * usdToInr),
                        max: Math.round(basePrice * 1.1 * usdToInr),
                        confidence: 0.92
                    },
                    imageUrl: `https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop` // Default high-end placeholder
                })
            }
        } catch (error) {
            console.error('Scan Error:', error)
            setIsScanning(false)
        }
    }

    const [isUploading, setIsUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Preview local
        const objectUrl = URL.createObjectURL(file)
        setPreviewUrl(objectUrl)
        setIsUploading(true)

        try {
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `public/${fileName}`

            const { data, error } = await supabase.storage
                .from('car-images')
                .upload(filePath, file)

            if (error) throw error

            const { data: { publicUrl } } = supabase.storage
                .from('car-images')
                .getPublicUrl(filePath)

            setManualForm(prev => ({ ...prev, imageUrl: publicUrl }))
        } catch (error) {
            console.error('Upload Error:', error)
            alert('Failed to upload image. Make sure "car-images" bucket exists in Supabase.')
        } finally {
            setIsUploading(false)
        }
    }

    const handlePublish = async (data: any) => {
        setIsSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                const proceed = confirm("Please sign in to publish your car listing. Would you like to go to the login page?")
                if (proceed) router.push("/login")
                return
            }

            const imgValue = data.imageUrl || "/cars/placeholder.png"

            const carData = {
                make: data.make || "Unknown",
                model: data.model || "Unknown",
                year: Number(data.year) || new Date().getFullYear(),
                price: Number(data.price || data.suggestedPrice?.recommended || 0),
                fuel_type: data.fuelType || "Petrol",
                transmission: data.transmission || "Automatic",
                mileage: Number(data.mileage) || 0,
                city: data.city || "Mumbai",
                vin: data.vin || null,
                is_published: true,
                seller_id: user?.id || null,
                images: [imgValue]
            }

            if (isNaN(carData.price)) carData.price = 0
            if (isNaN(carData.mileage)) carData.mileage = 0

            const { error } = await supabase.from('cars').insert(carData)
            if (error) throw error

            setIsSuccess(true)
            setTimeout(() => router.push('/dashboard'), 2000)
        } catch (error) {
            console.error("Listing Error:", error)
            alert("Failed to publish car. Check your database connection.")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isSuccess) {
        return (
            <div className="max-w-4xl mx-auto px-6 py-32 flex flex-col items-center text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-8 shadow-xl shadow-green-500/20"
                >
                    <CheckCircle2 className="h-12 w-12 text-white" />
                </motion.div>
                <h1 className="text-4xl font-black italic uppercase mb-4">Listing Live!</h1>
                <p className="text-muted-foreground">Your car has been successfully added to the inventory Matrix.</p>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto px-6 py-12">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-black tracking-tight mb-4 italic text-primary uppercase">List Your Vehicle</h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto uppercase text-[10px] font-black tracking-widest leading-loose">
                    Enter your vehicle specifications into the global matrix. Our marketplace uses advanced data mapping to reach elite buyers.
                </p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-background border-2 border-primary/10 rounded-[4rem] p-12 shadow-2xl relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 p-12 opacity-5 -rotate-12"><FileText className="h-48 w-48" /></div>

                <h3 className="text-3xl font-black italic tracking-tighter uppercase text-primary mb-12 flex items-center gap-4">
                    <span className="p-3 bg-primary/10 rounded-2xl"><Zap className="h-6 w-6" /></span>
                    Vehicle Specifications
                </h3>

                <div className="grid gap-12 relative z-10">
                    {/* Image Section */}
                    <div className="flex flex-col gap-6 p-10 bg-secondary/30 rounded-[3rem] border-2 border-dashed border-primary/20">
                        <label className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                            <Camera className="h-5 w-5 text-primary" /> Matrix Visual Data
                        </label>

                        <div className="flex flex-col md:flex-row gap-8 items-center">
                            <div className="relative w-full md:w-64 aspect-[16/10] bg-background rounded-3xl overflow-hidden border-2 border-primary/10 shadow-xl group">
                                {previewUrl || manualForm.imageUrl ? (
                                    <img src={previewUrl || manualForm.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                                        <UploadCloud className="h-8 w-8 opacity-20" />
                                        <span className="text-[10px] font-black uppercase opacity-40">No Visual Seed</span>
                                    </div>
                                )}
                                {isUploading && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                                        <Loader2 className="h-8 w-8 text-white animate-spin" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 flex flex-col gap-4 w-full">
                                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Upload a high-resolution photo of your vehicle for the catalog.</p>
                                <div className="flex gap-4">
                                    <input type="file" id="car-photo" className="hidden" accept="image/*" onChange={handleFileUpload} />
                                    <label htmlFor="car-photo" className="flex-1 cursor-pointer bg-primary text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all text-center flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                                        <Camera className="h-4 w-4" /> Select Image
                                    </label>
                                </div>
                                <input
                                    placeholder="OR INJECT IMAGE URL MANUALLY..."
                                    className="w-full bg-background border-2 border-border/50 rounded-2xl px-6 py-4 font-black transition-all outline-none text-[10px] uppercase tracking-widest focus:border-primary/50"
                                    value={manualForm.imageUrl}
                                    onChange={(e) => setManualForm({ ...manualForm, imageUrl: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Brand/Make</label>
                            <select
                                className="bg-secondary/50 border-none rounded-2xl px-6 py-5 font-bold focus:ring-2 focus:ring-primary/50 text-sm"
                                value={manualForm.make}
                                onChange={(e) => setManualForm({ ...manualForm, make: e.target.value })}
                            >
                                <option value="">Select Manufacturer</option>
                                <option value="Tesla">Tesla</option>
                                <option value="BMW">BMW</option>
                                <option value="Audi">Audi</option>
                                <option value="Mercedes-Benz">Mercedes-Benz</option>
                                <option value="Porsche">Porsche</option>
                                <option value="Ferrari">Ferrari</option>
                                <option value="Lamborghini">Lamborghini</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Model Designation</label>
                            <input
                                placeholder="e.g. SF90 Stradale"
                                className="bg-secondary/50 border-none rounded-2xl px-6 py-5 font-bold focus:ring-2 focus:ring-primary/50 text-sm"
                                value={manualForm.model}
                                onChange={(e) => setManualForm({ ...manualForm, model: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-primary" /> Production Year
                            </label>
                            <input
                                type="number"
                                placeholder="2024"
                                className="bg-secondary/50 border-none rounded-2xl px-6 py-5 font-bold text-sm"
                                value={manualForm.year}
                                onChange={(e) => setManualForm({ ...manualForm, year: parseInt(e.target.value) })}
                            />
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-primary" /> Listing Price (₹)
                            </label>
                            <input
                                type="number"
                                placeholder="Price"
                                className="bg-secondary/50 border-none rounded-2xl px-6 py-5 font-bold text-sm"
                                value={manualForm.price}
                                onChange={(e) => setManualForm({ ...manualForm, price: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="flex flex-col gap-4">
                            <label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center gap-2"><Fuel className="h-3 w-3" /> Core Fuel</label>
                            <select
                                className="bg-secondary/50 border-none rounded-2xl px-5 py-5 text-xs font-bold"
                                value={manualForm.fuelType}
                                onChange={(e) => setManualForm({ ...manualForm, fuelType: e.target.value })}
                            >
                                <option value="Petrol">Petrol</option>
                                <option value="Electric">Electric</option>
                                <option value="Diesel">Diesel</option>
                                <option value="Hybrid">Hybrid</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center gap-2"><Gauge className="h-3 w-3" /> Usage (KM)</label>
                            <input
                                type="number"
                                placeholder="10,000"
                                className="bg-secondary/50 border-none rounded-2xl px-5 py-5 text-xs font-bold"
                                value={manualForm.mileage}
                                onChange={(e) => setManualForm({ ...manualForm, mileage: e.target.value })}
                            />
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center gap-2">Operational City</label>
                            <input
                                placeholder="Mumbai"
                                className="bg-secondary/50 border-none rounded-2xl px-5 py-5 text-xs font-bold"
                                value={manualForm.city}
                                onChange={(e) => setManualForm({ ...manualForm, city: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => handlePublish(manualForm)}
                        disabled={isSubmitting || !manualForm.make || !manualForm.model || !manualForm.price}
                        className="w-full bg-primary text-primary-foreground py-6 rounded-[2.5rem] font-black text-xl uppercase tracking-widest shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] mt-10 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : "Post Listing to Matrix"}
                    </button>
                </div>
            </motion.div>
        </div>
    )
}
