import mongoose from 'mongoose';

export const CATEGORIES = [
  'Grocery',
  'Clothing',
  'Electronics',
  'Food',
  'Salon',
  'Repair',
  'Stationery',
  'Other Services',
];

const businessSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Business name is required'], trim: true, maxlength: 90 },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: [true, 'Category is required'], enum: CATEGORIES },
    tagline: { type: String, trim: true, maxlength: 120, default: '' },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1200,
    },
    logoUrl: { type: String, trim: true, default: '' },
    coverUrl: { type: String, trim: true, default: '' },
    address: {
      line1: { type: String, required: [true, 'Street address is required'], trim: true },
      area: { type: String, trim: true, default: '' },
      city: { type: String, required: [true, 'City is required'], trim: true, index: true },
      pincode: { type: String, trim: true, default: '' },
    },
    phone: { type: String, required: [true, 'Contact number is required'], trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    website: { type: String, trim: true, default: '' },
    openingHours: { type: String, trim: true, default: 'Mon – Sat, 9:00 AM – 8:00 PM' },
    tags: { type: [String], default: [] },
    bookable: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    verified: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

businessSchema.index({ name: 'text', description: 'text', tags: 'text' });

businessSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    slug: this.slug,
    name: this.name,
    category: this.category,
    tagline: this.tagline,
    description: this.description,
    logoUrl: this.logoUrl,
    coverUrl: this.coverUrl,
    address: this.address,
    phone: this.phone,
    email: this.email,
    website: this.website,
    openingHours: this.openingHours,
    tags: this.tags,
    bookable: this.bookable,
    featured: this.featured,
    verified: this.verified,
    views: this.views,
    owner: this.owner?.toString?.() ?? this.owner,
    createdAt: this.createdAt,
  };
};

export const Business = mongoose.model('Business', businessSchema);
