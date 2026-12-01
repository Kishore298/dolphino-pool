const mongoose = require('mongoose');

const defaultSpaces = [
    { name: 'Homes & Villas', description: 'Bespoke backyard pools and private plunge pools crafted for modern residences.' },
    { name: 'Farmhouses', description: 'Expansive leisure pools and natural waterfall setups for weekend retreats.' },
    { name: 'Resorts', description: 'Statement infinity pools, rain dance zones, and signature water features.' },
    { name: 'Hotels', description: 'Architectural pool decks and cascading fountains built for hospitality.' },
    { name: 'Schools & Institutions', description: 'Safe, durable, regulation-ready civil and FRP training pools.' },
    { name: 'Commercial Spaces', description: 'Striking entrance fountains and recreational water installations.' }
];

const siteSettingsSchema = new mongoose.Schema({
    businessName: { type: String, default: 'Dolphino Swimming Pool Construction' },
    phone: { type: String },
    whatsapp: { type: String },
    email: { type: String },
    address: { type: String },
    googleMapsUrl: { type: String },
    instagramUrl: { type: String },
    facebookUrl: { type: String },
    youtubeUrl: { type: String },

    heroHeading: { type: String, default: 'Swimming Pools & Water Features Designed for Your Space' },
    heroSubheading: { type: String, default: 'Professional swimming pool construction and water-feature solutions across Tamil Nadu.' },
    ctaText: { type: String, default: 'Get a Free Quote' },

    heroImage: { type: String, default: '' },
    aboutImage: { type: String, default: '' },
    whyChooseUsImages: [{ type: String }],

    spacesWeTransform: {
        type: [{
            name: { type: String, required: true },
            description: { type: String, default: '' }
        }],
        default: defaultSpaces
    },

    aboutContent: { type: String },
    serviceAreas: { type: String },
    footerContent: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
