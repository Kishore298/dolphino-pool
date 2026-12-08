import { Link } from 'react-router-dom';
import { FaPhoneAlt } from 'react-icons/fa';

const DEFAULT_CTA_IMAGE = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=2000&auto=format&fit=crop';

const CtaSection = ({ settings }) => {
    const bgImage = DEFAULT_CTA_IMAGE;

    return (
        <section className="py-24 bg-gradient-to-br from-navy-900 via-primary to-secondary/90 text-white text-center px-4 relative overflow-hidden">
            {bgImage && (
                <img
                    src={bgImage}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-10 pointer-events-none"
                />
            )}

            <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-2xl md:text-5xl lg:text-6xl font-bold text-white mb-6">Ready to Build Your Dream Pool?</h2>
                <p className="text-lg text-gray-300 mb-10">
                    Get in touch with us today for a free consultation and quotation. Let's discuss how we can transform your space.
                </p>
                <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
                    <Link to="/contact" className="bg-secondary text-white px-8 py-4 rounded-md text-lg font-bold hover:bg-white hover:text-primary transition-colors w-full sm:w-auto">
                        Get a Free Quote
                    </Link>
                    <a href={`tel:${settings?.phone?.replace(/[^0-9+]/g, '') || '+916379388498'}`} className="flex items-center text-white border-2 border-white/30 px-8 py-4 rounded-md text-lg font-bold hover:bg-white/10 transition-colors w-full sm:w-auto justify-center">
                        <FaPhoneAlt className="mr-3" /> Call Us Now
                    </a>
                </div>
            </div>
        </section>
    );
};

export default CtaSection;
