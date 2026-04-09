"use client"

import { motion } from "framer-motion"
import { ShieldCheck, Zap, BarChart3, Users, Globe, Target, Sparkles, Car } from "lucide-react"
import Image from "next/image"

export default function AboutPage() {
    const FEATURES = [
        {
            icon: ShieldCheck,
            title: "Trusted Certification",
            description: "Every car on DriveAI goes through a rigorous digital and physical inspection process."
        },
        {
            icon: Zap,
            title: "AI-Powered Scanning",
            description: "Our proprietary AI technology identifies vehicle specifications and damage from just a few photos."
        },
        {
            icon: BarChart3,
            title: "Dynamic Pricing",
            description: "Market-accurate valuations using real-time data to ensure fair prices for buyers and sellers."
        },
        {
            icon: Users,
            title: "Community Driven",
            description: "We connect thousands of verified car enthusiasts and dealers in a safe, premium ecosystem."
        }
    ]

    return (
        <div className="flex flex-col gap-24 pb-24">
            {/* Hero Section */}
            <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-slate-950 text-white">
                <div className="absolute inset-0 z-0 opacity-40">
                    <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/30 rounded-full blur-[150px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[150px]" />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-black uppercase tracking-[0.2em] mb-8">
                            <Sparkles className="h-4 w-4 text-primary" /> The Future of Mobility
                        </span>
                        <h1 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter mb-8 leading-[0.9]">
                            Revolutionizing The <br />
                            <span className="text-primary italic">Car Market</span> With AI
                        </h1>
                        <p className="text-xl text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
                            DriveAI is more than just a marketplace. It's a high-performance ecosystem designed to make buying and selling cars as effortless as a single click.
                        </p>
                    </motion.div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
            </section>

            {/* Mission Section */}
            <section className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="relative"
                >
                    <div className="aspect-[4/5] bg-secondary/50 rounded-[4rem] overflow-hidden relative group shadow-2xl">
                        <Image
                            src="/about/innovation.png"
                            alt="Innovation in Automotive"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent z-[1]" />

                        {/* Quote Card */}
                        <div className="absolute bottom-10 left-10 right-10 glass p-8 rounded-[2.5rem] z-10 transition-all hover:scale-[1.02] duration-500">
                            <p className="text-2xl font-black text-white italic leading-tight">"We don't just list cars, we curate automotive experiences."</p>
                            <p className="text-primary font-bold mt-4 uppercase tracking-widest text-xs">— DRIVEAI FOUNDING TEAM</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="flex flex-col gap-10"
                >
                    <div>
                        <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter mb-6">Our <span className="text-primary italic">Story</span> & Vision</h2>
                        <p className="text-muted-foreground text-lg leading-relaxed font-medium">
                            Founded in 2024, DriveAI emerged from a simple frustration: the traditional car buying process was slow, opaque, and outdated. We decided to build a platform that leverages cutting-edge computer vision and machine learning to bring transparency and speed to the industry.
                        </p>
                    </div>

                    <div className="grid gap-6">
                        <div className="flex gap-6 items-start">
                            <div className="bg-primary/10 p-4 rounded-2xl">
                                <Target className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase italic tracking-tight mb-2">The Mission</h3>
                                <p className="text-muted-foreground text-sm font-medium">To democratize access to premium automotive data and simplify the transaction lifecycle for every user on the planet.</p>
                            </div>
                        </div>
                        <div className="flex gap-6 items-start">
                            <div className="bg-primary/10 p-4 rounded-2xl">
                                <Globe className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase italic tracking-tight mb-2">The Reach</h3>
                                <p className="text-muted-foreground text-sm font-medium">Expanding from a small boutique marketplace to a global network of trusted dealers and private sellers.</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Core Features Grid */}
            <section className="bg-secondary/20 py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-4">What Sets Us <span className="text-primary italic">Apart</span></h2>
                        <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-xs">Unmatched technology, Unbeatable convenience</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {FEATURES.map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-background p-10 rounded-[3rem] border border-transparent hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 transition-all group"
                            >
                                <div className="bg-secondary p-5 rounded-2xl w-fit mb-8 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <feature.icon className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-black uppercase italic tracking-tight mb-4">{feature.title}</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats / Numbers */}
            <section className="max-w-7xl mx-auto px-6 w-full">
                <div className="bg-primary rounded-[4rem] p-12 lg:p-20 text-primary-foreground grid grid-cols-2 lg:grid-cols-4 gap-12 text-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                        <Car className="h-[400px] w-[400px] absolute -right-20 -bottom-20 rotate-12" />
                    </div>

                    <div className="relative z-10">
                        <p className="text-4xl lg:text-6xl font-black tracking-tighter mb-2">240K+</p>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">Active Listings</p>
                    </div>
                    <div className="relative z-10 border-l border-white/10">
                        <p className="text-4xl lg:text-6xl font-black tracking-tighter mb-2">12M+</p>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">Market Scans</p>
                    </div>
                    <div className="relative z-10 border-l border-white/10">
                        <p className="text-4xl lg:text-6xl font-black tracking-tighter mb-2">98%</p>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">Accuracy Rate</p>
                    </div>
                    <div className="relative z-10 border-l border-white/10">
                        <p className="text-4xl lg:text-6xl font-black tracking-tighter mb-2">50+</p>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">Cities Covered</p>
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="max-w-4xl mx-auto px-6 text-center mt-12">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-8">Ready to experience the <span className="text-primary italic">Future</span>?</h2>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                    <a href="/register" className="w-full sm:w-auto bg-primary text-primary-foreground px-12 py-5 rounded-full font-black text-xl uppercase tracking-widest shadow-xl shadow-primary/20 hover:translate-y-[-4px] transition-all">Start Journey</a>
                    <a href="/cars" className="w-full sm:w-auto bg-secondary px-12 py-5 rounded-full font-black text-xl uppercase tracking-widest hover:bg-secondary/70 transition-all">Browse Inventory</a>
                </div>
            </section>
        </div>
    )
}
