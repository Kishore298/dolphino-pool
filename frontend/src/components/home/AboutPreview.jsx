import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const DEFAULT_ABOUT_IMAGE = '/about-team.jpg';

const AboutPreview = ({ settings }) => {
    const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const displayImage = settings?.aboutImage || DEFAULT_ABOUT_IMAGE;

    return (
        <section className="section-padding bg-white relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <motion.div
                    initial={{ opacity: 0, x: isMobile ? 0 : -50, y: isMobile ? 50 : 0 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">About Dolphino</h2>
                    <h3 className="text-2xl md:text-5xl font-bold text-primary mb-6">Creating Beautiful Spaces with Water</h3>

                    <div className="text-gray-600 space-y-4 mb-8 text-lg leading-relaxed">
                        <p>
                            {settings?.aboutContent || 'Dolphino Swimming Pool Construction is a premier provider of aquatic solutions based in Tamil Nadu. We specialize in designing and building high-quality swimming pools, mesmerizing fountains, and custom water features for residential and commercial properties.'}
                        </p>
                        <p>
                            With years of expertise, a commitment to quality materials, and a passion for architectural aesthetics, we transform ordinary spaces into extraordinary aquatic experiences.
                        </p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: isMobile ? 0 : 50, y: isMobile ? 50 : 0 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.8 }}
                    className="relative pb-5 pr-5 md:pb-6 md:pr-6"
                >
                    {/* Decorative background card */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 top-5 left-5 md:top-6 md:left-6 rounded-3xl bg-gradient-to-br from-aqua-light via-aqua-light to-accent/35 border border-secondary/15 shadow-sm z-0"
                    ></div>
                    <div className="relative rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/5 z-10 aspect-[4/3] bg-gradient-to-br from-navy-900 via-primary to-secondary flex items-center justify-center">
                        {displayImage ? (
                            <img
                                src={displayImage}
                                alt="Dolphino Pool Construction"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="text-center p-8 text-white">
                                <img src="/logo.png" alt="Dolphino" className="h-20 mx-auto mb-4 bg-white p-3 rounded-xl shadow" />
                                <p className="text-xl font-bold">End-to-End Aquatic Engineering</p>
                                <p className="text-sm text-gray-200 mt-1">Custom Pools · Fountains · Waterfalls · Rain Dance</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default AboutPreview;
