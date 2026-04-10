"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, SlidersHorizontal, Grid, List, ChevronRight, Zap, Filter, X, ChevronDown, Loader2 } from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import CarCard from "@/components/cars/CarCard"
import { MOCK_CARS } from "@/lib/data"
import { useSearchParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"

import { Suspense } from "react"

function CarListingContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const supabase = createClient()

    const [view, setView] = useState<"grid" | "list">("grid")
    const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "")
    const [dbCars, setDbCars] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    // Filter States
    const [budget, setBudget] = useState<number>(100000000)
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])
    const [selectedBody, setSelectedBody] = useState<string[]>([])

    const brands = ["Tesla", "BMW", "Audi", "Mercedes-Benz", "Porsche", "Lexus", "Lamborghini", "Ferrari"]
    const bodyTypes = ["Sedan", "SUV", "Coupe", "Hypercar", "Electric"]

    useEffect(() => {
        const fetchCars = async () => {
            setIsLoading(true)
            try {
                const { data, error } = await supabase
                    .from('cars')
                    .select('*')
                    .eq('is_published', true)

                if (data) {
                    const mapped = data.map((car: any) => ({
                        id: car.id,
                        make: car.make,
                        model: car.model,
                        year: car.year,
                        price: Number(car.price),
                        fuelType: car.fuel_type || "Petrol",
                        transmission: car.transmission || "Automatic",
                        mileage: car.mileage || 0,
                        image: car.images?.[0] || "/cars/placeholder.png",
                        location: car.city || "Mumbai",
                        status: car.status || "available"
                    }))
                    setDbCars(mapped)
                }
            } catch (err) {
                console.error("Fetch Error:", err)
            } finally {
                setIsLoading(false)
            }
        }
        fetchCars()
    }, [])

    const filteredCars = useMemo(() => {
        let results = [...dbCars, ...MOCK_CARS]

        // Search Query
        if (searchQuery) {
            results = results.filter(car =>
                car.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
                car.model.toLowerCase().includes(searchQuery.toLowerCase())
            )
        }

        // Budget Filter
        results = results.filter(car => car.price <= budget)

        // Brand Filter
        if (selectedBrands.length > 0) {
            results = results.filter(car => selectedBrands.includes(car.make))
        }

        // Body Type Filter (Mocked mapping)
        if (selectedBody.length > 0) {
            results = results.filter(car => {
                const type = car.fuelType === "Electric" ? "Electric" :
                    car.price > 30000000 ? "Hypercar" : "Sedan"
                return selectedBody.includes(type)
            })
        }

        return results
    }, [searchQuery, budget, dbCars, selectedBrands, selectedBody])

    const toggleBrand = (brand: string) => {
        setSelectedBrands(prev =>
            prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
        )
    }

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val)
    }

    return (
        <div className="flex flex-col gap-12 pb-24 min-h-screen bg-background">
            <Navbar />

            <div className="max-w-7xl mx-auto w-full px-6 pt-32 flex flex-col lg:grid lg:grid-cols-[320px_1fr] gap-12">
                {/* Enhanced Filter Matrix */}
                <aside className="flex flex-col gap-6">
                    <div className="bg-secondary/30 p-8 rounded-[3rem] border border-border/50 backdrop-blur-md sticky top-32">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black italic uppercase tracking-tighter">Filter <span className="text-primary italic">Matrix</span></h3>
                            {(selectedBrands.length > 0 || selectedBody.length > 0 || budget < 100000000 || searchQuery) && (
                                <button
                                    onClick={() => { setSelectedBrands([]); setSelectedBody([]); setBudget(100000000); setSearchQuery("") }}
                                    className="text-[10px] font-black uppercase text-primary hover:underline"
                                >
                                    Reset
                                </button>
                            )}
                        </div>

                        <div className="flex flex-col gap-8">
                            {/* Search */}
                            <div className="flex flex-col gap-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Text Search</label>
                                <div className="relative">
                                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Car make or model..."
                                        className="w-full bg-background border px-12 py-3.5 rounded-2xl text-[11px] font-bold focus:ring-2 ring-primary/20 transition-all outline-none"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Budget Slider */}
                            <div className="flex flex-col gap-4">
                                <div className="flex justify-between items-end px-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Max Budget</label>
                                    <span className="text-[11px] font-black text-primary italic">{formatCurrency(budget)}</span>
                                </div>
                                <input
                                    type="range"
                                    min="100000"
                                    max="100000000"
                                    step="100000"
                                    className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    value={budget}
                                    onChange={(e) => setBudget(Number(e.target.value))}
                                />
                            </div>

                            {/* Brands Grid */}
                            <div className="flex flex-col gap-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Premium Brands</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {brands.map(brand => (
                                        <button
                                            key={brand}
                                            onClick={() => toggleBrand(brand)}
                                            className={cn(
                                                "px-3 py-2.5 rounded-xl text-[10px] font-bold border transition-all truncate",
                                                selectedBrands.includes(brand)
                                                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                                    : "bg-background hover:bg-secondary border-border/50 text-muted-foreground"
                                            )}
                                        >
                                            {brand.split('-')[0]}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Body Types */}
                            <div className="flex flex-col gap-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Category</label>
                                <div className="flex flex-wrap gap-2">
                                    {bodyTypes.map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setSelectedBody(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])}
                                            className={cn(
                                                "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                                                selectedBody.includes(type)
                                                    ? "bg-primary/10 text-primary border-primary shadow-sm"
                                                    : "bg-background border-border/50 text-muted-foreground opacity-60"
                                            )}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <main className="flex flex-col gap-10">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <h1 className="text-4xl lg:text-5xl font-black italic uppercase tracking-tighter mb-2">Inventory <span className="text-primary italic">Matrix</span></h1>
                            <p className="text-muted-foreground font-bold text-sm">Showing <span className="text-foreground">{filteredCars.length}</span> Results</p>
                        </div>

                        <div className="flex items-center gap-2 p-1.5 bg-secondary/50 rounded-2xl w-fit border border-border/50">
                            <button
                                onClick={() => setView("grid")}
                                className={cn("p-3 rounded-xl transition-all", view === "grid" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-background")}
                            >
                                <Grid className="h-4 w-4" />
                            </button>
                            <button
                                onClick={() => setView("list")}
                                className={cn("p-3 rounded-xl transition-all", view === "list" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-background")}
                            >
                                <List className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Results Grid */}
                    <div className="relative">
                        {isLoading && filteredCars.length > 0 && (
                            <div className="absolute -top-12 right-0 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Synchronizing Live Matrix...
                            </div>
                        )}

                        {filteredCars.length === 0 && isLoading ? (
                            <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Scanning Grid...</p>
                            </div>
                        ) : (
                            <div className={cn(
                                "grid gap-8 transition-all duration-500",
                                view === "grid" ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
                            )}>
                                <AnimatePresence mode="popLayout">
                                    {filteredCars.length > 0 ? (
                                        filteredCars.map((car, i) => (
                                            <motion.div
                                                key={car.id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                            >
                                                <CarCard {...car} view={view} />
                                            </motion.div>
                                        ))
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="col-span-full h-96 flex flex-col items-center justify-center text-center gap-6"
                                        >
                                            <div className="p-8 bg-secondary/50 rounded-full border border-border/50">
                                                <X className="h-12 w-12 text-muted-foreground opacity-50" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-2xl font-black italic uppercase">Matrix Reset Required</h3>
                                                <p className="text-muted-foreground max-w-xs text-sm font-medium">No vehicles match your current filter parameters. Try adjusting your budget or brand choice.</p>
                                            </div>
                                            <button
                                                onClick={() => { setSelectedBrands([]); setSelectedBody([]); setBudget(100000000); setSearchQuery("") }}
                                                className="px-8 py-3 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all"
                                            >
                                                Reset Filters
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                </main>
            </div>
        </div>
    )
}

export default function CarListing() {
    return (
        <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
            </div>
        }>
            <CarListingContent />
        </Suspense>
    )
}
