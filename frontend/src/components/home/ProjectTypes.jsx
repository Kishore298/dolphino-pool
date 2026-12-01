import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCompass } from 'react-icons/fi';

const FALLBACK_SPACES = [
    { name: 'Homes & Villas', description: 'Bespoke backyard pools and private plunge pools crafted for modern residences.' },
    { name: 'Farmhouses', description: 'Expansive leisure pools and natural waterfall setups for weekend retreats.' },
    { name: 'Resorts', description: 'Statement infinity pools, rain dance zones, and signature water features.' },
    { name: 'Hotels', description: 'Architectural pool decks and cascading fountains built for hospitality.' },
    { name: 'Schools & Institutions', description: 'Safe, durable, regulation-ready civil and FRP training pools.' },
    { name: 'Commercial Spaces', description: 'Striking entrance fountains and recreational water installations.' }
];

const ProjectTypes = ({ settings }) => {
    const spaces = Array.isArray(settings?.spacesWeTransform) && settings.spacesWeTransform.length > 0
        ? settings.spacesWeTransform
        : FALLBACK_SPACES;

    return (
        <section className="section-padding bg-gray-50">
            <div className="text-center max-w-3xl mx-auto mb-14">
                <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">Versatile Solutions</h2>
                <h3 className="text-2xl md:text-5xl font-bold text-primary mb-4">Spaces We Transform</h3>
                <p className="text-gray-600 text-sm md:text-base">
                    Tailored aquatic engineering and water-feature designs across residential, hospitality, and commercial environments.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {spaces.map((space, index) => (
                    <motion.div
                        key={space._id || `${space.name}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                        className="group bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-xl hover:border-secondary/40 transition-all duration-300 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex items-center justify-between mb-5">
                                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-aqua-light text-secondary font-bold text-base group-hover:bg-secondary group-hover:text-white transition-colors">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <FiCompass className="text-gray-300 group-hover:text-secondary transition-colors text-xl" />
                            </div>

                            <h4 className="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                                {space.name}
                            </h4>

                            {space.description && (
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    {space.description}
                                </p>
                            )}
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-100">
                            <Link
                                to="/contact"
                                className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-secondary group-hover:text-primary transition-colors"
                            >
                                Plan a Project <FiArrowRight className="ml-1.5 transform group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
};

export default ProjectTypes;
