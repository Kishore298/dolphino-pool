const mongoose = require('mongoose');
const Gallery = require('../models/Gallery');
const Service = require('../models/Service');
const cloudinary = require('../utils/cloudinary');

// @desc    Get all gallery images
// @route   GET /api/gallery
// @access  Public
const getGallery = async (req, res) => {
    try {
        const { category, service, mediaType, limit, includeUnpublished } = req.query;
        let query = includeUnpublished === 'true' ? {} : { isPublished: true };
        
        if (category && category !== 'All') {
            query.category = category;
        }

        if (mediaType && ['image', 'video'].includes(mediaType)) {
            query.mediaType = mediaType;
        }

        if (service && service !== 'All') {
            if (mongoose.Types.ObjectId.isValid(service)) {
                query.service = service;
            } else {
                const serviceDoc = await Service.findOne({ slug: service }).select('_id');
                if (!serviceDoc) {
                    return res.json([]);
                }
                query.service = serviceDoc._id;
            }
        }

        let galleryQuery = Gallery.find(query)
            .sort({ displayOrder: 1, createdAt: -1 })
            .populate('service', 'name slug category')
            .populate('project', 'name slug');
        
        if (limit) {
            galleryQuery = galleryQuery.limit(parseInt(limit));
        }

        const gallery = await galleryQuery;
        res.json(gallery);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const sanitizeGalleryPayload = (body) => {
    const payload = { ...body };
    if (payload.service === '') payload.service = null;
    if (payload.project === '') payload.project = null;
    return payload;
};

// @desc    Add gallery image
// @route   POST /api/gallery
// @access  Private
const addGalleryImage = async (req, res) => {
    try {
        const gallery = new Gallery(sanitizeGalleryPayload(req.body));
        const createdGallery = await gallery.save();
        res.status(201).json(createdGallery);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update gallery image
// @route   PUT /api/gallery/:id
// @access  Private
const updateGalleryImage = async (req, res) => {
    try {
        const gallery = await Gallery.findByIdAndUpdate(
            req.params.id,
            sanitizeGalleryPayload(req.body),
            { returnDocument: 'after' }
        );
        if (gallery) {
            res.json(gallery);
        } else {
            res.status(404).json({ message: 'Gallery image not found' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete gallery image
// @route   DELETE /api/gallery/:id
// @access  Private
const deleteGalleryImage = async (req, res) => {
    try {
        const gallery = await Gallery.findById(req.params.id);
        if (gallery) {
            // Delete from cloudinary
            if (gallery.publicId) {
                await cloudinary.uploader.destroy(gallery.publicId);
            }
            await gallery.deleteOne();
            res.json({ message: 'Gallery image removed' });
        } else {
            res.status(404).json({ message: 'Gallery image not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getGallery,
    addGalleryImage,
    updateGalleryImage,
    deleteGalleryImage
};
