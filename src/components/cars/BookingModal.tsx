"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Calendar, Clock, X, Zap, Loader2, CheckCircle2 } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"

interface BookingModalProps {
    isOpen: boolean
    onClose: () => void
    carId: string
    carName: string
    userId?: string
}

export default function BookingModal({ isOpen, onClose, carId, carName, userId }: BookingModalProps) {
    const supabase = createClient()
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!userId) {
            setError("Please login to book a test drive")
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            const { error: bookingError } = await supabase
                .from('bookings')
                .insert([
                    {
                        user_id: userId,
                        car_id: carId,
                        booking_date: date,
                        booking_time: time,
                        status: 'pending'
                    }
                ])

            if (bookingError) throw bookingError

            setIsSuccess(true)
            setTimeout(() => {
                onClose()
                setIsSuccess(false)
                setDate("")
                setTime("")
            }, 3000)

        } catch (err: any) {
            console.error("Booking Error:", err)
            setError(err.message || "Something went wrong. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="w-full max-w-xl bg-background border-2 border-primary/20 rounded-[3rem] shadow-2xl overflow-hidden relative"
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
                                <h2 className="text-4xl font-black italic uppercase italic tracking-tighter">Booking <span className="text-primary">Confirmed!</span></h2>
                                <p className="text-muted-foreground font-medium">Your requests for <span className="text-foreground font-bold">{carName}</span> has been sent. The seller will contact you shortly.</p>
                                <div className="h-1 w-full bg-secondary rounded-full mt-4 overflow-hidden">
                                    <motion.div
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 3 }}
                                        className="h-full bg-primary"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col">
                                <div className="bg-primary/5 p-12 border-b">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center font-black italic shadow-lg shadow-primary/20">
                                            <Calendar className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-black uppercase tracking-tighter text-3xl italic">Schedule <span className="text-primary italic">Test Drive</span></h3>
                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none">Vehicle: {carName}</p>
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground font-medium text-sm leading-relaxed">Experience the peak of performance first hand. Select your preferred date and time for the viewing.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="p-12 flex flex-col gap-8">
                                    {error && (
                                        <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs font-black uppercase tracking-widest px-6 py-4 rounded-2xl text-center">
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Select Date</label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    required
                                                    value={date}
                                                    onChange={(e) => setDate(e.target.value)}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-12 py-4 font-bold transition-all outline-none"
                                                />
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary opacity-50" />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Select Time</label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    required
                                                    value={time}
                                                    onChange={(e) => setTime(e.target.value)}
                                                    className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-12 py-4 font-bold transition-all outline-none"
                                                />
                                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary opacity-50" />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        disabled={isLoading}
                                        type="submit"
                                        className="w-full bg-primary text-primary-foreground py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Zap className="h-5 w-5 fill-current" />
                                                Synchronize Booking
                                            </>
                                        )}
                                    </button>

                                    <p className="text-[9px] text-center font-bold text-muted-foreground uppercase tracking-widest opacity-40">
                                        Subject to showroom availability and seller verification
                                    </p>
                                </form>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
