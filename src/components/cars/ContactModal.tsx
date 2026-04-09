"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MessageSquare, PhoneCall, X, Send, Phone, Zap, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface ContactModalProps {
    isOpen: boolean
    onClose: () => void
    carName: string
    sellerName: string
    sellerAvatar?: string
    defaultTab?: "chat" | "call"
}

export default function ContactModal({
    isOpen,
    onClose,
    carName,
    sellerName,
    sellerAvatar,
    defaultTab = "chat"
}: ContactModalProps) {
    const [activeTab, setActiveTab] = useState<"chat" | "call">(defaultTab)
    const [message, setMessage] = useState(`Hi ${sellerName}, I'm interested in your ${carName}. Is it still available?`)
    const [isSent, setIsSent] = useState(false)

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault()
        if (!message.trim()) return

        // Simulate sending
        setIsSent(true)
        setTimeout(() => {
            onClose()
            setTimeout(() => {
                setIsSent(false)
                setMessage("")
            }, 500)
        }, 2000)
    }

    const sellerPhone = "+91 98765-43210" // Mock phone

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="w-full max-w-lg bg-background border-2 border-primary/20 rounded-[3rem] shadow-2xl overflow-hidden relative"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-3 hover:bg-secondary rounded-full transition-all text-muted-foreground z-10"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <div className="flex flex-col">
                            {/* Header */}
                            <div className="bg-primary/5 p-10 border-b">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shadow-lg relative overflow-hidden">
                                        {sellerAvatar ? (
                                            <img src={sellerAvatar} alt={sellerName} className="object-cover w-full h-full" />
                                        ) : (
                                            <div className="font-black text-xl italic uppercase font-italic">{sellerName.charAt(0)}</div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-black uppercase tracking-tighter text-2xl italic leading-none">{sellerName}</h3>
                                            <ShieldCheck className="h-4 w-4 text-primary" />
                                        </div>
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1 opacity-60">Verified Premium Seller</p>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex bg-secondary/50 p-1.5 rounded-2xl gap-2">
                                    <button
                                        onClick={() => setActiveTab("chat")}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                            activeTab === "chat" ? "bg-white dark:bg-slate-900 text-primary shadow-md" : "text-muted-foreground hover:bg-white/50"
                                        )}
                                    >
                                        <MessageSquare className="h-4 w-4" /> Message
                                    </button>
                                    <button
                                        onClick={() => setActiveTab("call")}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                            activeTab === "call" ? "bg-white dark:bg-slate-900 text-primary shadow-md" : "text-muted-foreground hover:bg-white/50"
                                        )}
                                    >
                                        <Phone className="h-4 w-4" /> Call
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-10 min-h-[300px] flex flex-col">
                                {activeTab === "chat" ? (
                                    <form onSubmit={handleSendMessage} className="flex flex-col gap-6 h-full flex-1">
                                        {isSent ? (
                                            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 animate-in fade-in zoom-in duration-500">
                                                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mb-2">
                                                    <Send className="h-8 w-8" />
                                                </div>
                                                <h4 className="text-2xl font-black italic uppercase italic tracking-tighter">Transmission <span className="text-primary italic">Successful</span></h4>
                                                <p className="text-muted-foreground font-medium text-sm">Your message has been encrypted and sent to the seller's secure matrix.</p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 italic">Vehicle Inquiry</label>
                                                    <div className="bg-secondary/50 px-6 py-4 rounded-2xl text-xs font-bold border border-border/10">
                                                        {carName}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2 flex-1">
                                                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 italic">Your Message</label>
                                                    <textarea
                                                        required
                                                        value={message}
                                                        onChange={(e) => setMessage(e.target.value)}
                                                        rows={4}
                                                        className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-6 py-4 font-bold transition-all outline-none resize-none"
                                                        placeholder="Ask the seller a question..."
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    className="w-full bg-primary text-primary-foreground py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                                                >
                                                    <Zap className="h-4 w-4 fill-current" />
                                                    Encrypted Send
                                                </button>
                                            </>
                                        )}
                                    </form>
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-8 py-8 animate-in slide-in-from-bottom-4 duration-500">
                                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                            <PhoneCall className="h-10 w-10 animate-bounce" />
                                        </div>
                                        <div className="text-center">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-4">Direct Communication Line</h4>
                                            <p className="text-4xl font-black italic tracking-tighter text-primary">{sellerPhone}</p>
                                        </div>
                                        <a
                                            href={`tel:${sellerPhone.replace(/\s|-/g, '')}`}
                                            className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                                        >
                                            Establish Connection
                                        </a>
                                        <p className="text-[9px] text-center font-bold text-muted-foreground uppercase tracking-widest opacity-40 max-w-[200px]">
                                            Cellular rates may apply. Connection is secured via end-to-end encryption.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
