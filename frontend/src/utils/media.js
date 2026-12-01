import { optimizeCloudinaryUrl } from './optimizeCloudinaryUrl';

export const isVideoUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('/video/upload/') || /\.(mp4|mov|avi|mkv|webm)(\?.*)?$/i.test(lowerUrl);
};

/**
 * Generates a lightweight JPEG poster thumbnail from a Cloudinary video URL.
 * Returns null for non-Cloudinary URLs so callers can fall back to <video preload="metadata">.
 */
export const getVideoPosterUrl = (url, width = 800) => {
    if (!url || !url.includes('cloudinary.com') || !url.includes('/video/upload/')) {
        return null;
    }
    return url
        .replace('/upload/', `/upload/so_0,q_auto,f_jpg,w_${width}/`)
        .replace(/\.(mp4|mov|avi|mkv|webm)(\?.*)?$/i, '.jpg');
};

export const getThumbUrl = (url, mediaType = 'image', width = 800) => {
    if (mediaType === 'video') {
        return getVideoPosterUrl(url, width);
    }
    return optimizeCloudinaryUrl(url, 'image', width);
};

/**
 * Matches a project category string against a Service when explicit relatedServices is empty.
 */
export const matchesServiceFallback = (categoryStr, service) => {
    if (!categoryStr || !service) return false;
    const cat = categoryStr.toLowerCase().trim();
    const sName = (service.name || '').toLowerCase();
    const sCat = (service.category || '').toLowerCase();

    if (cat === sCat) return true;
    if (cat.includes('frp') && sName.includes('frp')) return true;
    if (cat.includes('civil') && sName.includes('civil')) return true;
    if (cat.includes('rain dance') && sName.includes('rain dance')) return true;
    if (cat.includes('waterfall') && sName.includes('waterfall')) return true;
    if (cat.includes('fountain') && sName.includes('fountain')) return true;
    if (cat.includes('pool') && sCat === 'swimming pools') return true;
    return false;
};

export const projectMatchesService = (project, service) => {
    if (!project || !service) return false;
    const related = project.relatedServices || [];
    if (related.length > 0) {
        return related.some((s) => (s._id || s) === service._id);
    }
    return matchesServiceFallback(project.category, service);
};

/**
 * Builds a unified, deduplicated list of works (projects, project photos/videos, and service media).
 * If `targetService` is provided, scopes items strictly to that service.
 */
export const buildWorksList = ({ services = [], projects = [], targetService = null }) => {
    const items = [];
    const seenUrls = new Set();

    const addItem = (entry) => {
        if (!entry.url) return;
        const normalizedUrl = entry.url.trim();
        if (seenUrls.has(normalizedUrl)) return;
        seenUrls.add(normalizedUrl);
        items.push({ ...entry, url: normalizedUrl });
    };

    const getMatchingServiceIds = (project) =>
        services.filter((svc) => projectMatchesService(project, svc)).map((svc) => svc._id);

    // 1. Projects (mainImage, galleryImages, and projectVideos)
    projects.forEach((project) => {
        if (project.isPublished === false) return;
        if (targetService && !projectMatchesService(project, targetService)) return;

        const serviceIds = targetService
            ? [targetService._id]
            : getMatchingServiceIds(project);

        if (project.mainImage) {
            addItem({
                id: `project-${project._id}`,
                kind: 'project',
                mediaType: isVideoUrl(project.mainImage) ? 'video' : 'image',
                url: project.mainImage,
                title: project.name,
                subtitle: project.location,
                badge: project.category,
                category: project.category,
                projectSlug: project.slug,
                serviceIds,
            });
        }

        (project.galleryImages || []).forEach((mediaUrl, idx) => {
            const type = isVideoUrl(mediaUrl) ? 'video' : 'image';
            addItem({
                id: `project-media-${project._id}-${idx}`,
                kind: 'project-media',
                mediaType: type,
                url: mediaUrl,
                title: project.name,
                subtitle: project.location,
                badge: project.category,
                category: project.category,
                projectSlug: project.slug,
                serviceIds,
            });
        });

        (project.projectVideos || []).forEach((videoUrl, idx) => {
            addItem({
                id: `project-video-${project._id}-${idx}`,
                kind: 'project-video',
                mediaType: 'video',
                url: videoUrl,
                title: `${project.name} — Video`,
                subtitle: project.location,
                badge: project.category,
                category: project.category,
                projectSlug: project.slug,
                serviceIds,
            });
        });
    });

    // 2. Service's own galleryImages (supports both images and videos)
    const scopedServices = targetService ? [targetService] : services;
    scopedServices.forEach((svc) => {
        (svc.galleryImages || []).forEach((url, idx) => {
            const type = isVideoUrl(url) ? 'video' : 'image';
            addItem({
                id: `service-${svc._id}-${idx}`,
                kind: 'service-media',
                mediaType: type,
                url,
                title: svc.name,
                subtitle: svc.category,
                badge: svc.name,
                category: svc.category,
                projectSlug: null,
                serviceIds: [svc._id],
            });
        });
    });

    return items;
};
