"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Calculator, Percent, Calendar, DollarSign, Zap, ArrowRight, Wallet, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmiCalculatorModalProps {
    isOpen: boolean
    onClose: () => void
    carPrice: number
    carName: string
}

export default function EmiCalculatorModal({ isOpen, onClose, carPrice, carName }: EmiCalculatorModalProps) {
    const [downPayment, setDownPayment] = useState(Math.round(carPrice * 0.2)) // Default 20%
    const [tenure, setTenure] = useState(12) // Default to 12 months
    const [interestRate, setInterestRate] = useState(8.5) // Default 8.5%
    const [emi, setEmi] = useState(0)

    const tenureOptions = [3, 6, 12, 16, 24, 30]

    useEffect(() => {
        const principal = carPrice - downPayment
        const monthlyRate = interestRate / (12 * 100)
        const emiValue = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1)
        setEmi(Math.round(emiValue))
    }, [carPrice, downPayment, tenure, interestRate])

    const calculateEmiForTenure = (months: number) => {
        const principal = carPrice - downPayment
        const monthlyRate = interestRate / (12 * 100)
        const emiValue = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
        return Math.round(emiValue)
    }

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val)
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

                        <div className="flex flex-col">
                            <div className="bg-primary/5 p-10 border-b">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center font-black italic shadow-lg shadow-primary/20">
                                        <Wallet className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-black uppercase tracking-tighter text-3xl italic">EMI <span className="text-primary italic">Matrix</span></h3>
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none">Vehicle: {carName}</p>
                                    </div>
                                </div>
                                <p className="text-muted-foreground font-medium text-sm leading-relaxed">Customize your loan profile to see the real-time financial impact on your dream vehicle.</p>
                            </div>

                            <div className="p-10 flex flex-col gap-8 max-h-[65vh] overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="flex flex-col gap-8">
                                        {/* Down Payment Slider */}
                                        <div className="flex flex-col gap-4">
                                            <div className="flex justify-between items-end px-1">
                                                <div className="flex flex-col gap-1">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Down Payment</label>
                                                    <span className="text-[9px] font-bold text-primary uppercase">Min. 10% Required</span>
                                                </div>
                                                <span className="text-xs font-black text-primary">{formatCurrency(downPayment)}</span>
                                            </div>
                                            <input
                                                type="range"
                                                min={Math.round(carPrice * 0.1)}
                                                max={Math.round(carPrice * 0.9)}
                                                step={10000}
                                                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                                value={downPayment}
                                                onChange={(e) => setDownPayment(Number(e.target.value))}
                                            />
                                        </div>

                                        {/* Tenure Selection Grid */}
                                        <div className="flex flex-col gap-4">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Select Loan Tenure</label>
                                            <div className="grid grid-cols-3 gap-3">
                                                {tenureOptions.map(option => (
                                                    <button
                                                        key={option}
                                                        onClick={() => setTenure(option)}
                                                        className={cn(
                                                            "p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1",
                                                            tenure === option
                                                                ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                                                                : "border-transparent bg-secondary/30 hover:bg-secondary/50"
                                                        )}
                                                    >
                                                        <span className={cn("text-[10px] font-black uppercase", tenure === option ? "text-primary" : "text-foreground")}>
                                                            {option} Mo
                                                        </span>
                                                        <span className="text-[8px] font-bold text-muted-foreground opacity-60">
                                                            {formatCurrency(calculateEmiForTenure(option))}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Interest Rate Slider */}
                                        <div className="flex flex-col gap-4">
                                            <div className="flex justify-between items-end px-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Interest Rate (% p.a.)</label>
                                                <span className="text-xs font-black text-primary">{interestRate}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min={6}
                                                max={18}
                                                step={0.5}
                                                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                                value={interestRate}
                                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                            />
                                        </div>
                                    </div>

                                    {/* Result Area */}
                                    <div className="bg-secondary/30 rounded-[2.5rem] p-8 border border-border/50 flex flex-col justify-center items-center text-center gap-6 relative overflow-hidden group shadow-inner">
                                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform duration-700"><Clock className="h-24 w-24" /></div>
                                        <div className="space-y-2 relative z-10">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Monthly Installment Plan</p>
                                            <p className="text-5xl font-black text-primary italic tracking-tighter transition-all duration-500 group-hover:scale-105">{formatCurrency(emi)}</p>
                                            <p className="text-[9px] font-bold text-green-500 uppercase tracking-widest">for {tenure} months</p>
                                        </div>
                                        <div className="w-full h-px bg-border/50 my-2" />
                                        <div className="flex flex-col gap-3 w-full relative z-10">
                                            <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                                                <span>Total Payable</span>
                                                <span className="text-foreground">{formatCurrency(emi * tenure + downPayment)}</span>
                                            </div>
                                            <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                                                <span>Loan Principal</span>
                                                <span className="text-foreground">{formatCurrency(carPrice - downPayment)}</span>
                                            </div>
                                            <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                                                <span>Total Interest</span>
                                                <span className="text-destructive">+{formatCurrency((emi * tenure) - (carPrice - downPayment))}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4 mt-4">
                                    <button
                                        onClick={onClose}
                                        className="w-full bg-primary text-primary-foreground py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                                    >
                                        Apply for Financing
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                    <p className="text-[9px] text-center font-bold text-muted-foreground uppercase tracking-widest opacity-40">
                                        *Indicative figures only. All EMI calculations are subject to banking approval and individual credit scores.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
