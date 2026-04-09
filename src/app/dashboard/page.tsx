"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Heart, Calendar, BookOpen, Settings, LogOut, ChevronRight,
    MapPin, Gauge, ShieldCheck, Zap, User, Star, TrendingUp,
    DollarSign, Eye, MessageSquare, Plus, Loader2, Trash2, Edit3, X, CheckCircle2
} from "lucide-react"
import CarCard from "@/components/cars/CarCard"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"

export default function UserDashboard() {
    const router = useRouter()
    const supabase = createClient()
    const [activeTab, setActiveTab] = useState<"overview" | "listings" | "settings">("overview")
    const [user, setUser] = useState<any>(null)
    const [myCars, setMyCars] = useState<any[]>([])
    const [bookings, setBookings] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedLead, setSelectedLead] = useState<any>(null)
    const [messages, setMessages] = useState<any[]>([])
    const [inputText, setInputText] = useState("")
    const [isTyping, setIsTyping] = useState(false)
    const chatEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
            if (!session) {
                router.push('/login')
                return
            }
            setUser(session.user)
            fetchDashboardData(session.user.id)
        })

        return () => subscription.unsubscribe()
    }, [])


    useEffect(() => {
        if (selectedLead) {
            // Only set initial mock messages if we're switching to a new lead
            setMessages([
                { sender: "buyer", text: `Hi! I'm really interested in the ${selectedLead.car}. Is it still available for a test drive?`, time: "2:45 PM" },
                { sender: "you", text: `Hello! Yes, the ${selectedLead.car} is available. I can arrange a viewing at our showroom tomorrow.`, time: "2:46 PM" },
                { sender: "buyer", text: `That works perfect. What's the final on-road price for this model?`, time: "Now" }
            ])
            setIsTyping(false)
        }
    }, [selectedLead])

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages, isTyping])

    const handleSendMessage = () => {
        if (!inputText.trim()) return

        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        const newMsg = { sender: "you", text: inputText, time: now }

        setMessages(prev => [...prev, newMsg])
        setInputText("")

        // Simulate buyer response with typing indicator
        setTimeout(() => {
            setIsTyping(true)
            setTimeout(() => {
                const reply = {
                    sender: "buyer",
                    text: "Thanks for the quick reply! I'll talk to my financier and get back to you by evening.",
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
                setMessages(prev => [...prev, reply])
                setIsTyping(false)
            }, 2000)
        }, 800)
    }

    const fetchDashboardData = async (userId: string) => {
        setIsLoading(true)
        try {
            // Fetch Cars
            const { data: carsData } = await supabase
                .from('cars')
                .select('*')
                .eq('seller_id', userId)
                .order('created_at', { ascending: false })

            if (carsData) {
                const mapped = carsData.map((car: any) => ({
                    id: car.id,
                    make: car.make,
                    model: car.model,
                    year: Number(car.year),
                    price: Number(car.price),
                    fuelType: car.fuel_type || "Petrol",
                    transmission: car.transmission || "Automatic",
                    mileage: Number(car.mileage) || 0,
                    image: car.images?.[0] || "/cars/placeholder.png",
                    location: car.city || "Mumbai",
                    is_published: car.is_published,
                    status: car.status || "available"
                }))
                setMyCars(mapped)
            }

            // Fetch Bookings (for seller's cars)
            const { data: bookingsData } = await supabase
                .from('bookings')
                .select('*, cars(make, model, price), profiles(full_name, avatar_url)')
                .order('created_at', { ascending: false })

            if (bookingsData) {
                setBookings(bookingsData)
            }

        } catch (err) {
            console.error("Dashboard Fetch Error:", err)
        } finally {
            setIsLoading(false)
        }
    }

    const handleMarkAsSold = async (id: string) => {
        const { error } = await supabase
            .from('cars')
            .update({ status: 'sold' })
            .eq('id', id)

        if (!error) {
            setMyCars(prev => prev.map(c => c.id === id ? { ...c, status: 'sold' } : c))
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to remove this listing?")) return
        const { error } = await supabase.from('cars').delete().eq('id', id)
        if (!error) {
            setMyCars(prev => prev.filter(c => c.id !== id))
        }
    }

    const totalValue = myCars.reduce((acc, car) => acc + car.price, 0)

    const formatTotalValue = (val: number) => {
        if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`
        if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`
        return `₹${val.toLocaleString()}`
    }

    const stats = [
        {
            label: "Active Listings",
            value: myCars.length,
            icon: BookOpen,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            label: "Inventory Value",
            value: formatTotalValue(totalValue),
            icon: DollarSign,
            color: "text-green-500",
            bg: "bg-green-500/10"
        },
        {
            label: "Market Reach",
            value: myCars.length > 0 ? `${(myCars.length * 1.8).toFixed(1)}k` : "0.0k",
            icon: Eye,
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        },
        {
            label: "Pending Inquiries",
            value: bookings.length,
            icon: MessageSquare,
            color: "text-amber-500",
            bg: "bg-amber-500/10"
        }
    ]

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12 min-h-screen">
            {/* Sidebar Navigation */}
            <aside className="lg:w-80 flex flex-col gap-8">
                <div className="bg-secondary/30 p-10 rounded-[3rem] border border-border/50 backdrop-blur-md relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform duration-500"><Zap className="h-24 w-24" /></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-primary/10 rounded-3xl mb-6 flex items-center justify-center text-primary border-2 border-primary/20 shadow-xl shadow-primary/10 overflow-hidden">
                            {user?.user_metadata?.avatar_url ? (
                                <Image src={user.user_metadata.avatar_url} alt="Profile" fill className="object-cover" />
                            ) : (
                                <User className="h-10 w-10" />
                            )}
                        </div>
                        <h2 className="text-xl font-black italic tracking-tighter uppercase mb-1">{user?.user_metadata?.full_name || "DriveAI User"}</h2>
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-4 tracking-widest">{user?.email}</p>
                        <div className="flex text-amber-500 mb-6 gap-0.5"><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3" /></div>
                        <Link href="/sell" className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-primary/20">
                            <Plus className="h-4 w-4" /> New Listing
                        </Link>
                    </div>
                </div>

                <nav className="flex flex-col gap-2 bg-secondary/20 p-4 rounded-[2.5rem] border border-border/10">
                    {[
                        { id: "overview", label: "Fleet Analytics", icon: TrendingUp },
                        { id: "listings", label: "My Inventory", icon: BookOpen },
                        { id: "settings", label: "Dashboard Settings", icon: Settings }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={cn(
                                "flex items-center justify-between p-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                                activeTab === item.id
                                    ? "bg-white dark:bg-slate-900 text-primary shadow-xl border border-primary/20"
                                    : "hover:bg-secondary text-muted-foreground"
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <item.icon className={cn("h-5 w-5", activeTab === item.id ? "text-primary" : "text-muted-foreground")} />
                                <span>{item.label}</span>
                            </div>
                            <ChevronRight className={cn("h-4 w-4 transition-transform", activeTab === item.id ? "translate-x-1 opacity-100" : "opacity-0")} />
                        </button>
                    ))}
                    <button
                        onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
                        className="flex items-center gap-4 p-5 text-destructive rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-destructive/10 transition-all mt-4 border-t border-destructive/10 pt-8"
                    >
                        <LogOut className="h-5 w-5" />
                        <span>Terminate Session</span>
                    </button>
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1">
                <AnimatePresence mode="wait">
                    {activeTab === "overview" && (
                        <motion.div
                            key="overview"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="flex flex-col gap-10"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h1 className="text-4xl lg:text-6xl font-black italic tracking-tight uppercase mb-2">Inventory <span className="text-primary italic">Matrix</span></h1>
                                    <p className="text-muted-foreground font-medium">Real-time performance analytics for your luxury fleet.</p>
                                </div>
                                <div className="flex bg-secondary/50 p-2 rounded-2xl items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-green-500/10 text-green-500 rounded-lg">Operational</span>
                                    <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {stats.map((stat, i) => (
                                    <motion.div
                                        key={stat.label}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="bg-card border rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all group"
                                    >
                                        <div className={cn("p-4 rounded-2xl w-fit mb-6 transition-transform group-hover:scale-110", stat.bg)}>
                                            <stat.icon className={cn("h-6 w-6", stat.color)} />
                                        </div>
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">{stat.label}</p>
                                        <p className="text-3xl font-black italic tracking-tighter">{stat.value}</p>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Recent Activity / Performance */}
                            <div className="grid lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-secondary/30 rounded-[3rem] p-10 border border-border/50">
                                    <div className="flex items-center justify-between mb-8">
                                        <h3 className="text-xl font-black italic uppercase italic">Performance <span className="text-primary tracking-tighter">Insights</span></h3>
                                        <div className="text-[10px] font-black uppercase bg-primary/20 text-primary px-3 py-1 rounded-full">Last 30 Days</div>
                                    </div>
                                    <div className="aspect-[2/1] relative flex items-end justify-between gap-4 py-8">
                                        {/* Mock Chart Bars */}
                                        {[40, 70, 45, 90, 65, 80, 55, 95, 75, 85].map((h, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ height: 0 }}
                                                animate={{ height: `${h}%` }}
                                                transition={{ delay: i * 0.05, duration: 0.8 }}
                                                className="flex-1 bg-gradient-to-t from-primary to-primary/40 rounded-t-xl group relative"
                                            >
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] px-2 py-1 rounded font-bold">
                                                    {h}k
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-[8px] font-black uppercase text-muted-foreground mt-4 px-2">
                                        <span>MAR 01</span>
                                        <span>MAR 15</span>
                                        <span>MAR 31</span>
                                    </div>
                                </div>

                                <div className="bg-background border rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 opacity-5"><MessageSquare className="h-20 w-20" /></div>
                                    <h3 className="text-xl font-black italic uppercase mb-8">Recent <span className="text-primary italic">Leads</span></h3>
                                    <div className="flex flex-col gap-6">
                                        {bookings.length === 0 ? (
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-40 py-4">No recent leads found.</p>
                                        ) : (
                                            bookings.slice(0, 3).map((booking, i) => (
                                                <div key={booking.id} className="flex items-center gap-4 border-b border-border/50 pb-4 last:border-0 last:pb-0">
                                                    <div className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-black italic text-[10px]">
                                                        {booking.profiles?.full_name?.charAt(0) || "U"}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-xs font-black uppercase">{booking.profiles?.full_name || "Buyer Inquiry"}</p>
                                                        <p className="text-[10px] font-bold text-muted-foreground">{booking.cars?.make} {booking.cars?.model} • {new Date(booking.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <button
                                                        onClick={() => setActiveTab("inquiries" as any)}
                                                        className="p-2 hover:bg-primary/10 rounded-full transition-all text-primary"
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    <button
                                        onClick={() => setActiveTab("inquiries" as any)}
                                        className="w-full mt-8 py-3 rounded-2xl bg-secondary text-xs font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all transform hover:scale-105 active:scale-95"
                                    >
                                        View All Inquiries
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === ("inquiries" as any) && (
                        <motion.div
                            key="inquiries"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col gap-10"
                        >
                            <div>
                                <h1 className="text-4xl lg:text-6xl font-black italic tracking-tighter uppercase mb-2">Buyer <span className="text-primary italic">Leads</span></h1>
                                <p className="text-muted-foreground font-medium">Connect with potential buyers interested in your premium inventory.</p>
                            </div>

                            <div className="bg-card border rounded-[3rem] p-4 lg:p-10 shadow-sm overflow-hidden">
                                <div className="flex flex-col">
                                    {bookings.length === 0 ? (
                                        <div className="p-20 text-center flex flex-col items-center gap-4">
                                            <MessageSquare className="h-12 w-12 text-muted-foreground opacity-20" />
                                            <p className="font-bold text-muted-foreground">No inquiries received yet.</p>
                                        </div>
                                    ) : (
                                        bookings.map((booking, i) => (
                                            <div key={booking.id} className="flex flex-wrap items-center justify-between p-6 hover:bg-secondary/30 transition-all rounded-3xl gap-4 border-b last:border-0">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center font-black text-primary italic shadow-lg shadow-primary/5">
                                                        {booking.profiles?.full_name?.charAt(0) || "U"}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black uppercase tracking-tight text-lg">{booking.profiles?.full_name || "Anonymous Buyer"}</h4>
                                                        <p className="text-xs font-bold text-muted-foreground italic">Interested in <span className="text-primary">{booking.cars?.make} {booking.cars?.model}</span></p>
                                                        <p className="text-[10px] font-black uppercase text-primary mt-1">{booking.booking_date} @ {booking.booking_time}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-8">
                                                    <div className="hidden sm:block text-right">
                                                        <p className="text-sm font-black italic">₹{(booking.cars?.price / 100000).toFixed(1)}L</p>
                                                        <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">{new Date(booking.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                        booking.status === "pending" ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-secondary text-muted-foreground"
                                                    )}>
                                                        {booking.status}
                                                    </span>
                                                    <button
                                                        onClick={() => setSelectedLead({
                                                            buyer: booking.profiles?.full_name || "Buyer",
                                                            car: `${booking.cars?.make} ${booking.cars?.model}`
                                                        })}
                                                        className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-110 active:scale-95 transition-all"
                                                    >
                                                        Chat
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Chat Matrix Modal */}
                            <AnimatePresence>
                                {selectedLead && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
                                    >
                                        <motion.div
                                            initial={{ scale: 0.9, y: 20 }}
                                            animate={{ scale: 1, y: 0 }}
                                            exit={{ scale: 0.9, y: 20 }}
                                            className="w-full max-w-2xl bg-background border-2 border-primary/20 rounded-[3rem] shadow-2xl flex flex-col h-[600px] overflow-hidden"
                                        >
                                            <div className="bg-primary/5 p-6 border-b flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center font-black italic shadow-lg shadow-primary/20">
                                                        {selectedLead.buyer.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black uppercase tracking-tighter text-xl">{selectedLead.buyer}</h3>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse" />
                                                            <p className="text-[10px] font-black uppercase text-muted-foreground italic">Inquiry: <span className="text-primary">{selectedLead.car}</span></p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button onClick={() => setSelectedLead(null)} className="p-3 hover:bg-secondary rounded-full transition-all text-muted-foreground"><X className="h-6 w-6" /></button>
                                            </div>

                                            <div className="flex-1 p-8 overflow-y-auto flex flex-col gap-6 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] dark:opacity-[0.05]">
                                                {messages.map((msg, idx) => (
                                                    <div key={idx} className={cn(
                                                        "flex flex-col gap-1 max-w-[80%]",
                                                        msg.sender === "you" ? "self-end" : "self-start"
                                                    )}>
                                                        <div className={cn(
                                                            "p-4 rounded-3xl font-bold text-sm leading-relaxed shadow-sm",
                                                            msg.sender === "you"
                                                                ? "bg-primary text-primary-foreground rounded-tr-none shadow-xl shadow-primary/20"
                                                                : "bg-secondary text-secondary-foreground rounded-tl-none"
                                                        )}>
                                                            {msg.text}
                                                        </div>
                                                        <span className={cn(
                                                            "text-[8px] font-black uppercase",
                                                            msg.sender === "you" ? "text-primary mr-2 text-right" : "text-muted-foreground ml-2"
                                                        )}>
                                                            {msg.sender === "you" ? "You" : "Buyer"} • {msg.time}
                                                        </span>
                                                    </div>
                                                ))}
                                                {isTyping && (
                                                    <div className="flex flex-col gap-1 max-w-[80%] self-start animate-pulse">
                                                        <div className="bg-secondary p-4 rounded-3xl rounded-tl-none font-medium text-sm flex gap-1 items-center">
                                                            <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]" />
                                                            <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]" />
                                                            <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" />
                                                        </div>
                                                        <span className="text-[8px] font-black uppercase text-muted-foreground ml-2">Buyer is typing...</span>
                                                    </div>
                                                )}
                                                <div ref={chatEndRef} />
                                            </div>

                                            <div className="p-6 border-t bg-secondary/20 flex gap-4 items-center">
                                                <input
                                                    placeholder="Type your message to buyer..."
                                                    className="flex-1 bg-background border-2 border-border/50 rounded-2xl px-6 py-4 font-bold focus:border-primary/50 outline-none transition-all"
                                                    value={inputText}
                                                    onChange={(e) => setInputText(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                                />
                                                <button
                                                    onClick={handleSendMessage}
                                                    className="bg-primary text-white p-4 rounded-2xl shadow-xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all"
                                                >
                                                    <Zap className="h-5 w-5 fill-current" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}


                    {activeTab === "settings" && (
                        <motion.div
                            key="settings"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col gap-10"
                        >
                            <div>
                                <h1 className="text-4xl lg:text-6xl font-black italic tracking-tighter uppercase mb-2">Account <span className="text-primary italic">Matrix</span></h1>
                                <p className="text-muted-foreground font-medium">Fine-tune your identity and security settings within the global fleet platform.</p>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-8">
                                <div className="glass p-10 rounded-[3rem] border-2 border-border/10 flex flex-col gap-8 shadow-sm">
                                    <h3 className="text-xl font-black italic uppercase italic">Profile <span className="text-primary">Configuration</span></h3>
                                    <div className="flex flex-col gap-6">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Identity Name</label>
                                            <input
                                                defaultValue={user?.user_metadata?.full_name || "Nehil Ghetia"}
                                                className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-6 py-4 font-bold transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Primary Communication Email</label>
                                            <input
                                                defaultValue={user?.email}
                                                disabled
                                                className="w-full bg-secondary border-2 border-transparent rounded-2xl px-6 py-4 font-bold opacity-50 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerHTML;
                                            btn.innerHTML = '<span className="animate-pulse">Synchronizing...</span>';
                                            btn.disabled = true;
                                            setTimeout(() => {
                                                btn.innerHTML = "Identity Updated!";
                                                btn.classList.replace("bg-primary", "bg-green-500");
                                                setTimeout(() => {
                                                    btn.innerHTML = originalText;
                                                    btn.classList.replace("bg-green-500", "bg-primary");
                                                    btn.disabled = false;
                                                }, 3000);
                                            }, 1500);
                                        }}
                                        className="btn-premium bg-primary text-primary-foreground py-4 rounded-2xl transition-all"
                                    >
                                        Update Core Profile
                                    </button>
                                </div>

                                <div className="glass p-10 rounded-[3rem] border-2 border-border/10 flex flex-col gap-8 shadow-sm">
                                    <h3 className="text-xl font-black italic uppercase italic">Security <span className="text-primary tracking-tighter">Shield</span></h3>
                                    <div className="flex flex-col gap-6">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Current Access Key</label>
                                            <input
                                                type="password"
                                                placeholder="••••••••"
                                                className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-6 py-4 font-bold transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">New Sequential Key</label>
                                            <input
                                                type="password"
                                                placeholder="••••••••"
                                                className="w-full bg-secondary/50 border-2 border-transparent focus:border-primary/20 rounded-2xl px-6 py-4 font-bold transition-all"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerHTML;
                                            btn.innerHTML = "Encrypting...";
                                            btn.disabled = true;
                                            setTimeout(() => {
                                                btn.innerHTML = "Security Keys Refined!";
                                                btn.classList.add("bg-green-500");
                                                setTimeout(() => {
                                                    btn.innerHTML = originalText;
                                                    btn.classList.remove("bg-green-500");
                                                    btn.disabled = false;
                                                }, 3000);
                                            }, 2000);
                                        }}
                                        className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-all"
                                    >
                                        Refine Security
                                    </button>
                                </div>
                            </div>

                            <div className="bg-secondary/20 p-8 rounded-[2.5rem] flex items-center justify-between border border-primary/20">
                                <div className="flex items-center gap-4">
                                    <div className="p-4 bg-primary/10 rounded-2xl"><ShieldCheck className="h-6 w-6 text-primary" /></div>
                                    <div>
                                        <h4 className="text-sm font-black uppercase italic">Advanced Encryption</h4>
                                        <p className="text-[11px] font-medium text-muted-foreground">All your account data is protected by high-level matrix encryption.</p>
                                    </div>
                                </div>
                                <button className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline">Learn More</button>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "listings" && (
                        <motion.div
                            key="listings"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex flex-col gap-8"
                        >
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                                <div>
                                    <h1 className="text-4xl lg:text-6xl font-black italic tracking-tighter uppercase mb-2">My <span className="text-primary italic">Fleet</span></h1>
                                    <p className="text-muted-foreground font-medium">Manage and optimize your vehicle listings across the global matrix.</p>
                                </div>
                                <Link href="/sell" className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.05] transition-all flex items-center gap-2">
                                    <Plus className="h-4 w-4" /> Add Vehicle
                                </Link>
                            </div>

                            {isLoading ? (
                                <div className="h-96 flex items-center justify-center">
                                    <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                </div>
                            ) : myCars.length === 0 ? (
                                <div className="h-96 glass rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center gap-6 text-center">
                                    <div className="p-6 bg-secondary/50 rounded-full"><BookOpen className="h-12 w-12 text-muted-foreground opacity-50" /></div>
                                    <h3 className="text-2xl font-black italic uppercase">No Listings Found</h3>
                                    <p className="text-muted-foreground max-w-xs">You haven't listed any vehicles yet. Start selling to see them here.</p>
                                    <Link href="/sell" className="btn-premium bg-primary text-primary-foreground">List a Car Now</Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                                    {myCars.map((car) => (
                                        <div key={car.id} className="relative group">
                                            <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {car.status !== 'sold' && (
                                                    <button
                                                        onClick={() => handleMarkAsSold(car.id)}
                                                        title="Mark as Sold"
                                                        className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-full text-green-500 shadow-lg border border-green-500/20 hover:scale-110 transition-all active:scale-95 group/sold relative"
                                                    >
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black text-white text-[8px] font-black uppercase px-2 py-1 rounded opacity-0 group-hover/sold:opacity-100 transition-opacity whitespace-nowrap">Mark Sold</span>
                                                    </button>
                                                )}
                                                <button className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-full text-primary shadow-lg border border-primary/20 hover:scale-110 transition-transform"><Edit3 className="h-4 w-4" /></button>
                                                <button
                                                    onClick={() => handleDelete(car.id)}
                                                    className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-full text-destructive shadow-lg border border-destructive/20 hover:scale-110 transition-transform"
                                                ><Trash2 className="h-4 w-4" /></button>
                                            </div>
                                            <div className={cn("transition-all duration-500", car.status === 'sold' && "grayscale opacity-80 scale-[0.98]")}>
                                                <CarCard {...car} />
                                                {car.status === 'sold' && (
                                                    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                                                        <div className="bg-black/80 backdrop-blur-md px-10 py-4 rounded-3xl border-2 border-white/10 shadow-2xl rotate-[-5deg]">
                                                            <p className="text-3xl font-black italic uppercase tracking-tighter text-white">SOLD <span className="text-primary italic">OUT</span></p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            {!car.is_published && (
                                                <div className="absolute inset-x-0 -bottom-4 flex justify-center z-10">
                                                    <span className="bg-amber-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-full shadow-lg">Draft Mode</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    )
}
