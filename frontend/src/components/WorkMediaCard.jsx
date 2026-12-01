import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiPlay, FiVideo, FiImage, FiMapPin, FiArrowRight } from 'react-icons/fi';
import { getThumbUrl } from '../utils/media';

const WorkMediaCard = ({ item, index = 0, onOpen, heightClass = 'h-72 md:h-80' }) => {
    const isVideo = item.mediaType === 'video';
    const posterUrl = isVideo ? getThumbUrl(item.url, 'video', 800) : getThumbUrl(item.url, 'image', 800);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
            onClick={onOpen}
            className={`group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer bg-navy-900 ${heightClass}`}
        >
            {isVideo ? (
                posterUrl ? (
                    <img
                        src={posterUrl}
                        alt={item.title || 'Video work'}
                        loading="lazy"
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                ) : (
                    <video
                        src={item.url}
                        preload="metadata"
                        muted
                        playsInline
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                )
            ) : (
                <img
                    src={posterUrl || item.url}
                    alt={item.title || 'Completed work'}
                    loading="lazy"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
            )}

            {/* Top badges */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                {item.badge && (
                    <span className="px-2.5 py-1 bg-navy-900/75 backdrop-blur-sm text-white text-[11px] font-bold rounded-full uppercase tracking-wider truncate max-w-[65%]">
                        {item.badge}
                    </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-primary text-[11px] font-bold rounded-full shadow-sm">
                    {isVideo ? (
                        <>
                            <FiVideo className="text-secondary" /> Video
                        </>
                    ) : item.kind === 'project' ? (
                        <>
                            <FiImage className="text-secondary" /> Project
                        </>
                    ) : (
                        <>
                            <FiImage className="text-secondary" /> Photo
                        </>
                    )}
                </span>
            </div>

            {/* Centered Play Button for Videos */}
            {isVideo && (
                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <div className="w-14 h-14 rounded-full bg-secondary/90 group-hover:bg-secondary group-hover:scale-110 transition-all duration-300 flex items-center justify-center shadow-xl ring-4 ring-white/30">
                        <FiPlay className="text-white text-xl ml-0.5" />
                    </div>
                </div>
            )}

            {/* Bottom Gradient & Info */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/20 to-transparent flex flex-col justify-end p-5">
                {item.title && (
                    <h4 className="text-white font-bold text-lg md:text-xl leading-snug line-clamp-1 drop-shadow">
                        {item.title}
                    </h4>
                )}
                <div className="flex items-center justify-between gap-2 mt-1">
                    {item.subtitle && (
                        <span className="text-gray-200 text-xs md:text-sm flex items-center truncate">
                            {item.kind === 'project' && <FiMapPin className="mr-1 shrink-0 text-accent" />}
                            <span className="truncate">{item.subtitle}</span>
                        </span>
                    )}
                    {item.projectSlug && (
                        <Link
                            to={`/projects/${item.projectSlug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="ml-auto shrink-0 inline-flex items-center text-accent hover:text-white text-xs font-bold transition-colors"
                        >
                            Case Study <FiArrowRight className="ml-1" />
                        </Link>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default WorkMediaCard;
