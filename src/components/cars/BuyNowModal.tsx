"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingCart, CheckCircle2, X, Zap, Loader2, ShieldCheck, CreditCard, User, MapPin, Phone, ArrowRight, ArrowLeft, Ticket, Tag, Landmark, Smartphone, LandmarkIcon, QrCode, MonitorDot, ChevronDown, Sparkles, Clock, Calendar } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import Image from "next/image"

interface BuyNowModalProps {
    isOpen: boolean
    onClose: () => void
    car: {
        id: string
        make: string
        model: string
        year: number
        price: number
        vin?: string
        city?: string
        images?: string[]
    }
    userId?: string
}

const countryCodes = [
    { code: "+91", country: "IN", flag: "🇮🇳" },
    { code: "+1", country: "US", flag: "🇺🇸" },
    { code: "+44", country: "GB", flag: "🇬🇧" },
    { code: "+971", country: "AE", flag: "🇦🇪" },
    { code: "+61", country: "AU", flag: "🇦🇺" },
    { code: "+81", country: "JP", flag: "🇯🇵" },
    { code: "+49", country: "DE", flag: "🇩🇪" },
    { code: "+33", country: "FR", flag: "🇫🇷" },
    { code: "+65", country: "SG", flag: "🇸🇬" },
]

export default function BuyNowModal({ isOpen, onClose, car, userId }: BuyNowModalProps) {
    const supabase = createClient()
    const scrollRef = useRef<HTMLDivElement>(null)
    const [step, setStep] = useState(1)
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Selection States
    const [selectedBank, setSelectedBank] = useState<string | null>(null)
    const [selectedTenure, setSelectedTenure] = useState<number | null>(null)

    // Reset scroll when step changes
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }, [step])

    // Coupon & Discount Stats
    const [couponCode, setCouponCode] = useState("")
    const [discountAmount, setDiscountAmount] = useState(0)
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)
    const [couponSuccess, setCouponSuccess] = useState(false)

    // Form States
    const [formData, setFormData] = useState({
        fullName: "",
        countryCode: "+91",
        phone: "",
        address: "",
        panNumber: "",
        paymentMethod: "upi",
        agreed: false
    })

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val)
    }

    const nextStep = () => {
        if (step === 1) {
            if (!formData.fullName || !formData.phone || !formData.address) {
                setError("Please complete all identity fields")
                return
            }
            if (formData.phone.length !== 10) {
                setError("Invalid Contact: 10-digit number required")
                return
            }
        }
        setError(null)
        setStep(prev => prev + 1)
    }

    const prevStep = () => {
        if (step === 3) {
            setStep(2)
            return
        }
        setStep(prev => prev - 1)
    }

    const handleApplyCoupon = async () => {
        if (!userId) {
            setError("Matrix Authentication Required: Please login to apply coupons")
            return
        }

        setIsApplyingCoupon(true)
        setError(null)
        setCouponSuccess(false)

        try {
            const code = couponCode.toUpperCase()

            // Check for previous usage
            const { data: usage, error: usageError } = await supabase
                .from('purchases')
                .select('id')
                .eq('user_id', userId)
                .eq('coupon_code', code)
                .eq('payment_status', 'completed')
                .limit(1)

            if (usage && usage.length > 0) {
                setError("Protocol Restriction: One-time coupon already used")
                setIsApplyingCoupon(false)
                return
            }

            // Simulate server check delay
            await new Promise(resolve => setTimeout(resolve, 800))

            let discount = 0
            // Standardized lowered coupon values - Max Cap: ₹25,000
            if (code === "WELCOME25") discount = 25000
            else if (code === "DRIVE15") discount = 15000
            else if (code === "OFFER20") discount = 20000
            else if (code === "FIRSTBUY") discount = 10000

            if (discount > 0) {
                setDiscountAmount(discount)
                setCouponSuccess(true)
                setError(null)
            } else {
                setDiscountAmount(0)
                setError("Matrix Conflict: Invalid or Expired Coupon")
                setCouponSuccess(false)
            }
        } catch (err) {
            setError("System Error during coupon verification")
        } finally {
            setIsApplyingCoupon(false)
        }
    }

    const startGateway = () => {
        if (!formData.panNumber) {
            setError("PAN Number is required for tax compliance")
            return
        }

        if (!formData.agreed) {
            setError("Please agree to the terms and conditions")
            return
        }
        setError(null)
        setStep(3)
    }

    const handlePurchase = async () => {
        if (formData.paymentMethod === "netbanking" && !selectedBank) {
            setError("Protocol Error: Please select a bank portal")
            return
        }
        if (formData.paymentMethod === "financing" && !selectedTenure) {
            setError("Protocol Error: Please select an EMI tenure")
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            const finalAmount = car.price + (car.price * 0.18) + (car.price > 5000000 ? 150000 : 45000) - discountAmount

            const { error: purchaseError } = await supabase
                .from('purchases')
                .insert([
                    {
                        user_id: userId,
                        car_id: car.id,
                        amount: finalAmount,
                        coupon_code: couponSuccess ? couponCode.toUpperCase() : null,
                        payment_status: 'completed'
                    }
                ])

            if (purchaseError) throw purchaseError

            setIsSuccess(true)
            setTimeout(() => {
                onClose()
                window.location.reload()
            }, 4000)

        } catch (err: any) {
            console.error("Purchase Error:", err)
            setError(err.message || "Something went wrong. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '')
        if (val.length <= 10) {
            setFormData({ ...formData, phone: val })
        }
    }

    const taxAmount = car.price * 0.18
    const registrationFee = car.price > 5000000 ? 150000 : 45000
    const totalAmount = car.price + taxAmount + registrationFee - discountAmount

    const paymentOptions = [
        { id: "upi", label: "UPI Transfer", desc: "GPay / PhonePe / Paytm", icon: Smartphone },
        { id: "netbanking", label: "NetBanking", desc: "HDFC / ICICI / SBI", icon: LandmarkIcon },
        { id: "bank_transfer", label: "Bank Transfer", desc: "RTGS / NEFT / IMPS", icon: Landmark },
        { id: "financing", label: "Finance / EMI", desc: "Real-time Assessment", icon: CreditCard }
    ]

    const tenureOptions = [3, 6, 12, 16, 24, 30]

    const calculateEmi = (months: number) => {
        const principal = totalAmount * 0.8 // Assuming 20% downpayment simulation
        const monthlyRate = 10.5 / (12 * 100) // 10.5% interest
        const emiValue = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
        return Math.round(emiValue)
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="w-full max-w-2xl bg-background border-2 border-primary/20 rounded-[3rem] shadow-2xl overflow-hidden relative"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-3 hover:bg-secondary rounded-full transition-all text-muted-foreground z-10"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        {isSuccess ? (
                            <div className="p-16 flex flex-col items-center text-center gap-6">
                                <motion.div
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="h-24 w-24 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mb-4"
                                >
                                    <CheckCircle2 className="h-12 w-12" />
                                </motion.div>
                                <h2 className="text-4xl font-black italic uppercase tracking-tighter">Purchase <span className="text-primary italic">Successful!</span></h2>
                                <p className="text-muted-foreground font-medium text-lg">Transaction ID: <span className="text-foreground font-mono">DAI-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span></p>
                                <p className="text-muted-foreground">Congratulations! Your purchase of the <span className="text-foreground font-bold">{car.make} {car.model}</span> is confirmed. Asset allocation active.</p>
                                <div className="h-1 w-full bg-secondary rounded-full mt-4 overflow-hidden">
                                    <motion.div
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 4 }}
                                        className="h-full bg-primary"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col">
                                <div className="bg-primary/5 p-10 pr-20 border-b relative">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <ShoppingCart className="h-5 w-5 text-primary" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Checkout Matrix • Step {step} of 3</span>
                                        </div>
                                        <div className="flex gap-1.5 grayscale-[0.5]">
                                            <div className={cn("h-1.5 w-8 rounded-full transition-all duration-500", step >= 1 ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "bg-muted")} />
                                            <div className={cn("h-1.5 w-8 rounded-full transition-all duration-500", step >= 2 ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "bg-muted")} />
                                            <div className={cn("h-1.5 w-8 rounded-full transition-all duration-500", step >= 3 ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "bg-muted")} />
                                        </div>
                                    </div>
                                    <h3 className="font-black uppercase tracking-tighter text-4xl italic">
                                        {step === 1 && <><span className="text-foreground">Buyer</span> <span className="text-primary italic">Credentials</span></>}
                                        {step === 2 && <><span className="text-foreground">Payment</span> <span className="text-primary italic">Matrix</span></>}
                                        {step === 3 && <><span className="text-foreground">Gateway</span> <span className="text-primary italic">Protocol</span></>}
                                    </h3>
                                </div>

                                <div
                                    ref={scrollRef}
                                    className="p-10 flex flex-col gap-6 max-h-[60vh] overflow-y-auto custom-scrollbar"
                                >
                                    {error && (
                                        <div className={cn(
                                            "border text-[10px] font-black uppercase tracking-widest px-6 py-4 rounded-2xl text-center animate-shake",
                                            error.includes("Coupon") || error.includes("Restriction") ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-destructive/10 border-destructive/20 text-destructive"
                                        )}>
                                            {error}
                                        </div>
                                    )}

                                    {step === 1 && (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex flex-col gap-6"
                                        >
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Legal Full Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-40" />
                                                    <input
                                                        value={formData.fullName}
                                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                        placeholder="First & Last Name (As per ID)"
                                                        className="w-full bg-secondary/30 border-2 border-transparent focus:border-primary/20 focus:bg-background rounded-2xl px-12 py-5 font-bold text-sm outline-none transition-all placeholder:font-medium"
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Mobile Contact Matrix</label>
                                                <div className="flex gap-4">
                                                    <div className="relative group">
                                                        <select
                                                            value={formData.countryCode}
                                                            onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                                                            className="appearance-none bg-secondary/30 border-2 border-transparent focus:border-primary/20 rounded-2xl pl-4 pr-10 py-5 font-bold text-sm outline-none transition-all cursor-pointer h-full"
                                                        >
                                                            {countryCodes.map(c => (
                                                                <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none opacity-40" />
                                                    </div>
                                                    <div className="relative flex-1">
                                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-40" />
                                                        <input
                                                            value={formData.phone}
                                                            onChange={handlePhoneChange}
                                                            placeholder="10-Digit Contact Index"
                                                            className="w-full bg-secondary/30 border-2 border-transparent focus:border-primary/20 focus:bg-background rounded-2xl px-12 py-5 font-bold text-sm outline-none transition-all placeholder:font-medium"
                                                        />
                                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                                                            {formData.phone.length === 10 ? (
                                                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                            ) : (
                                                                <span className="text-[8px] font-black opacity-30 uppercase">{formData.phone.length}/10</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Delivery Convergence Axis</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-4 h-4 w-4 text-primary opacity-40" />
                                                    <textarea
                                                        rows={2}
                                                        value={formData.address}
                                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                        placeholder="Full Shipping Street Address, City, ZIP"
                                                        className="w-full bg-secondary/30 border-2 border-transparent focus:border-primary/20 focus:bg-background rounded-2xl px-12 py-5 font-bold text-sm outline-none transition-all resize-none placeholder:font-medium text-xs leading-relaxed"
                                                    />
                                                </div>
                                            </div>

                                            <div className="bg-gradient-to-br from-primary/5 to-secondary/30 rounded-[2rem] p-6 border border-primary/10 relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:rotate-12 transition-transform duration-700 font-black text-6xl italic">DAI</div>
                                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-4">Reservation Priority: {car.vin || "ALLOCATED"}</p>
                                                <div className="flex items-center gap-6">
                                                    {car.images?.[0] && (
                                                        <div className="relative h-20 w-28 rounded-2xl overflow-hidden shadow-xl shadow-black/20 hidden sm:block grayscale-[0.2] hover:grayscale-0 transition-all">
                                                            <Image src={car.images[0]} alt={car.model} fill className="object-cover" />
                                                        </div>
                                                    )}
                                                    <div className="flex-1 flex justify-between items-center">
                                                        <div>
                                                            <p className="font-black text-xl italic uppercase tracking-tighter leading-none mb-1">{car.make} <span className="text-primary">{car.model}</span></p>
                                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">{car.year} Matrix Performance Unit</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-black text-primary italic text-2xl tracking-tighter">{formatCurrency(car.price)}</p>
                                                            <p className="text-[8px] font-bold text-muted-foreground uppercase italic opacity-60 leading-none">Ex-Showroom Price</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 2 && (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex flex-col gap-8"
                                        >
                                            <div className="bg-secondary/30 rounded-[2.5rem] p-10 border border-border/50 shadow-inner overflow-hidden relative">
                                                {couponSuccess && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="absolute top-4 right-4 bg-green-500/10 text-green-500 text-[8px] font-black uppercase px-3 py-1 rounded-full border border-green-500/20 flex items-center gap-1 shadow-lg shadow-green-500/5"
                                                    >
                                                        <Sparkles className="h-2 w-2" /> Saving Matrix Applied
                                                    </motion.div>
                                                )}
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Base Allocation Price</span>
                                                        <span className="font-bold">{formatCurrency(car.price)}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-green-500">
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Tax (GST 18%)</span>
                                                        <span className="font-bold">+{formatCurrency(taxAmount)}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-green-500">
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Registration & Insurance</span>
                                                        <span className="font-bold">+{formatCurrency(registrationFee)}</span>
                                                    </div>

                                                    {discountAmount > 0 && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: -10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="flex justify-between items-center text-destructive border-t border-destructive/10 pt-4 mt-4"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-black uppercase tracking-widest">Strategic Discount</span>
                                                                <span className="text-[7px] font-black bg-destructive/10 px-1.5 py-0.5 rounded uppercase tracking-widest">Promo</span>
                                                            </div>
                                                            <span className="font-bold">-{formatCurrency(discountAmount)}</span>
                                                        </motion.div>
                                                    )}

                                                    <div className="h-px bg-border/50 my-6" />
                                                    <div className="flex justify-between items-end">
                                                        <div>
                                                            <span className="text-xs font-black uppercase tracking-tighter block mb-1">Final On-Road Total</span>
                                                            <div className="flex items-center gap-2">
                                                                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                                                                <span className="text-[9px] font-black uppercase text-green-500 tracking-widest">Guaranteed Price Lock</span>
                                                            </div>
                                                        </div>
                                                        <span className="text-4xl font-black text-primary italic tracking-tighter transition-all">{formatCurrency(totalAmount)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-3">
                                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Promo Verification</label>
                                                <div className="flex gap-3">
                                                    <div className="relative flex-1">
                                                        <Tag className={cn(
                                                            "absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors",
                                                            couponSuccess ? "text-green-500" : (error?.includes("Coupon") || error?.includes("Restriction") ? "text-red-500" : "text-primary opacity-40")
                                                        )} />
                                                        <input
                                                            value={couponCode}
                                                            onChange={(e) => {
                                                                setCouponCode(e.target.value.toUpperCase())
                                                                if (error?.includes("Coupon") || error?.includes("Restriction")) setError(null)
                                                            }}
                                                            placeholder="COUPON CODE"
                                                            className={cn(
                                                                "w-full bg-secondary/30 border-2 rounded-2xl px-12 py-4 font-bold text-[10px] outline-none transition-all placeholder:font-black placeholder:tracking-widest",
                                                                couponSuccess ? "border-green-500/30 focus:border-green-500/50" : (error?.includes("Coupon") || error?.includes("Restriction") ? "border-red-500/30 focus:border-red-500/50" : "border-transparent focus:border-primary/20 focus:bg-background")
                                                            )}
                                                        />
                                                        {couponSuccess && <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500 animate-in zoom-in" />}
                                                    </div>
                                                    <button
                                                        onClick={handleApplyCoupon}
                                                        disabled={isApplyingCoupon || !couponCode}
                                                        className={cn(
                                                            "px-8 border-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30 flex items-center justify-center transform active:scale-95",
                                                            couponSuccess ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
                                                        )}
                                                    >
                                                        {isApplyingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : (couponSuccess ? "APPLIED" : "APPLY")}
                                                    </button>
                                                </div>
                                                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
                                                    One-Time Codes: <span className="text-primary italic">WELCOME25</span>, <span className="text-primary italic">OFFER20</span>, <span className="text-primary italic">DRIVE15</span>, <span className="text-primary italic">FIRSTBUY</span>
                                                </p>
                                            </div>

                                            <div className="flex flex-col gap-4">
                                                <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Payment Choice Matrix</label>
                                                <div className="grid grid-cols-2 gap-4">
                                                    {paymentOptions.map(method => (
                                                        <button
                                                            key={method.id}
                                                            onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                                                            className={cn(
                                                                "p-6 rounded-3xl border-2 text-left transition-all relative overflow-hidden group",
                                                                formData.paymentMethod === method.id
                                                                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/5"
                                                                    : "border-transparent bg-secondary/30 hover:bg-secondary/50"
                                                            )}
                                                        >
                                                            <method.icon className={cn("h-5 w-5 mb-3 transition-colors", formData.paymentMethod === method.id ? "text-primary" : "text-muted-foreground")} />
                                                            <p className="text-xs font-black uppercase tracking-tight mb-1">{method.label}</p>
                                                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">{method.desc}</p>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-4">
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Identification Matrix (PAN Number)</label>
                                                    <div className="relative">
                                                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-40" />
                                                        <input
                                                            value={formData.panNumber}
                                                            onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                                                            placeholder="ABCDE1234F"
                                                            maxLength={10}
                                                            className="w-full bg-secondary/30 border-2 border-transparent focus:border-primary/20 focus:bg-background rounded-2xl px-12 py-5 font-bold text-sm outline-none transition-all uppercase placeholder:font-medium"
                                                        />
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => setFormData({ ...formData, agreed: !formData.agreed })}
                                                    className="flex items-center gap-4 px-2 group cursor-pointer text-left"
                                                >
                                                    <div className={cn(
                                                        "h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                                        formData.agreed ? "bg-primary border-primary text-white" : "border-muted-foreground/30 bg-secondary/50 group-hover:border-primary/50"
                                                    )}>
                                                        {formData.agreed && <CheckCircle2 className="h-4 w-4" />}
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors">
                                                        I agree to the <span className="text-primary italic underline decoration-primary/30 underline-offset-4 font-black">Purchase Protocol</span> & Asset Reservation Matrix.
                                                    </p>
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 3 && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="flex flex-col items-center justify-center py-6 gap-8 text-center"
                                        >
                                            {formData.paymentMethod === "upi" && (
                                                <div className="flex flex-col items-center gap-6">
                                                    <div className="relative p-8 bg-white rounded-[3rem] shadow-2xl shadow-black/10 border border-primary/5">
                                                        <QrCode className="h-56 w-56 text-slate-800" />
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-5">
                                                            <Zap className="h-32 w-32 text-primary" />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <h4 className="text-2xl font-black uppercase tracking-tight italic text-foreground leading-none">Scan <span className="text-primary">QR Interface</span></h4>
                                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Authorized: GPay • PhonePe • Paytm Matrix</p>
                                                    </div>
                                                </div>
                                            )}

                                            {formData.paymentMethod === "netbanking" && (
                                                <div className="w-full flex flex-col gap-6">
                                                    <div className="flex justify-between items-center px-4">
                                                        <div className="flex items-center gap-3">
                                                            <LandmarkIcon className="h-5 w-5 text-primary" />
                                                            <h4 className="text-xs font-black uppercase tracking-widest">Select <span className="text-primary">Primary Portal</span></h4>
                                                        </div>
                                                        {selectedBank && (
                                                            <motion.div
                                                                initial={{ opacity: 0, x: 10 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                className="text-[8px] font-black bg-green-500/10 text-green-500 px-3 py-1 rounded-full uppercase tracking-widest border border-green-500/20"
                                                            >
                                                                Active: {selectedBank}
                                                            </motion.div>
                                                        )}
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 auto-rows-fr">
                                                        {["HDFC BANK", "ICICI BANK", "SBI", "AXIS BANK"].map(bank => (
                                                            <button
                                                                key={bank}
                                                                onClick={() => {
                                                                    setSelectedBank(bank)
                                                                    setError(null)
                                                                }}
                                                                className={cn(
                                                                    "p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center justify-center gap-3 group relative overflow-hidden transform active:scale-95",
                                                                    selectedBank === bank
                                                                        ? "border-primary bg-primary/10 shadow-xl shadow-primary/10"
                                                                        : "border-transparent bg-secondary/30 hover:bg-secondary/50 hover:border-primary/10"
                                                                )}
                                                            >
                                                                <div className={cn(
                                                                    "absolute top-0 right-0 p-3 transition-opacity",
                                                                    selectedBank === bank ? "opacity-20" : "opacity-5 group-hover:opacity-10"
                                                                )}>
                                                                    <MonitorDot className="h-10 w-10 text-primary" />
                                                                </div>
                                                                <Landmark className={cn(
                                                                    "h-7 w-7 transition-all duration-500",
                                                                    selectedBank === bank ? "text-primary scale-110 drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : "text-muted-foreground group-hover:text-primary group-hover:scale-110"
                                                                )} />
                                                                <span className={cn(
                                                                    "text-[9px] font-black tracking-[0.2em] uppercase leading-none transition-colors",
                                                                    selectedBank === bank ? "text-primary" : "text-foreground opacity-60 group-hover:opacity-100"
                                                                )}>{bank}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {formData.paymentMethod === "bank_transfer" && (
                                                <div className="w-full bg-secondary/30 rounded-[2.5rem] p-10 border border-border/50 space-y-6 relative overflow-hidden group shadow-inner">
                                                    <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none group-hover:-translate-x-4 transition-transform duration-700"><LandmarkIcon className="h-48 w-48 text-primary" /></div>
                                                    <div className="flex items-center gap-4 border-b border-border/50 pb-6">
                                                        <div className="p-3 bg-primary/10 rounded-2xl">
                                                            <LandmarkIcon className="h-6 w-6 text-primary" />
                                                        </div>
                                                        <div className="text-left">
                                                            <h4 className="font-black uppercase tracking-widest text-xs italic leading-tight">Asset Allocation</h4>
                                                            <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">Verified RTGS/NEFT Matrix</p>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4 pt-4">
                                                        {[
                                                            { label: "Beneficiary", value: "DRIVE AI AUTOMOTIVE LTD" },
                                                            { label: "Account No", value: "9827 3645 2019" },
                                                            { label: "IFSC Matrix", value: "DRIVE0001AI" },
                                                            { label: "Bank Origin", value: "CITI BANK GLOBAL" }
                                                        ].map(row => (
                                                            <div key={row.label} className="flex justify-between items-center text-[9px] uppercase font-black p-4 bg-background/40 rounded-2xl border border-transparent hover:border-primary/10 transition-all cursor-copy group/row">
                                                                <span className="text-muted-foreground opacity-50 tracking-widest">{row.label}</span>
                                                                <span className="text-foreground tracking-tighter group-hover/row:text-primary transition-colors">{row.value}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {formData.paymentMethod === "financing" && (
                                                <div className="w-full flex flex-col gap-10">
                                                    <div className="flex flex-col items-center gap-6">
                                                        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center relative">
                                                            <ShieldCheck className="h-10 w-10 text-primary animate-pulse" />
                                                            <div className="absolute inset-0 border-2 border-primary/20 border-dashed rounded-full animate-spin-slow" />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <h4 className="text-2xl font-black uppercase tracking-tight italic">Eligibility <span className="text-primary">Verified</span></h4>
                                                            <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Select your strategic loan tenure</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-3">
                                                        {tenureOptions.map(option => (
                                                            <button
                                                                key={option}
                                                                onClick={() => {
                                                                    setSelectedTenure(option)
                                                                    setError(null)
                                                                }}
                                                                className={cn(
                                                                    "p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center gap-2 group relative overflow-hidden transform active:scale-95",
                                                                    selectedTenure === option
                                                                        ? "border-primary bg-primary/5 shadow-xl shadow-primary/5"
                                                                        : "border-transparent bg-secondary/30 hover:bg-secondary/50 hover:border-primary/10"
                                                                )}
                                                            >
                                                                <span className={cn(
                                                                    "text-xs font-black transition-colors uppercase tracking-widest",
                                                                    selectedTenure === option ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                                                )}>{option} Mo</span>
                                                                <span className="text-[8px] font-black text-foreground opacity-40">{formatCurrency(calculateEmi(option))}/mo</span>
                                                                {selectedTenure === option && (
                                                                    <motion.div
                                                                        layoutId="tenure-dot"
                                                                        className="absolute top-2 right-2 h-1.5 w-1.5 bg-primary rounded-full"
                                                                    />
                                                                )}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    {selectedTenure && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="bg-primary/5 p-6 rounded-[2rem] border border-primary/20"
                                                        >
                                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                                                <span className="text-muted-foreground">Monthly Commitment</span>
                                                                <span className="text-primary italic text-xl">{formatCurrency(calculateEmi(selectedTenure))}</span>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </div>
                                            )}

                                            <div className="bg-primary/5 px-10 py-6 rounded-[2rem] border border-primary/20 w-fit backdrop-blur-md shadow-xl shadow-primary/5 group transition-all hover:bg-primary/10">
                                                <div className="flex items-center gap-8">
                                                    <div className="text-left">
                                                        <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground leading-none mb-1">Total Transaction</p>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-ping" />
                                                            <span className="text-[7px] font-black uppercase text-green-500">Live Secure Lock</span>
                                                        </div>
                                                    </div>
                                                    <p className="text-4xl font-black text-primary italic tracking-tighter transition-all hover:scale-105 duration-300 transform active:scale-95">{formatCurrency(totalAmount)}</p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    <div className="flex gap-4 mt-6">
                                        {step > 1 && (
                                            <button
                                                onClick={prevStep}
                                                className="px-10 py-6 rounded-[2rem] bg-secondary hover:bg-secondary/80 font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 group border border-transparent active:scale-95"
                                            >
                                                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back
                                            </button>
                                        )}
                                        {step === 1 && (
                                            <button
                                                onClick={nextStep}
                                                className="flex-1 bg-primary text-primary-foreground py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                                            >
                                                Initialize Payment Matrix <ArrowRight className="h-4 w-4" />
                                            </button>
                                        )}
                                        {step === 2 && (
                                            <button
                                                onClick={startGateway}
                                                className="flex-1 bg-primary text-primary-foreground py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                                            >
                                                Activate Transaction <ArrowRight className="h-4 w-4" />
                                            </button>
                                        )}
                                        {step === 3 && (
                                            <button
                                                disabled={isLoading}
                                                onClick={handlePurchase}
                                                className="flex-1 bg-primary text-primary-foreground py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-primary/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                            >
                                                {isLoading ? (
                                                    <Loader2 className="h-5 w-5 animate-spin" />
                                                ) : (
                                                    <>
                                                        <Zap className="h-5 w-5 fill-current" />
                                                        Verify & Finalize Matrix
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-center gap-2 text-[8px] font-black uppercase tracking-widest opacity-20 mt-2">
                                        <ShieldCheck className="h-3 w-3" />
                                        DriveAI End-to-End Encryption Protocol Active
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
