import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    unit: { type: String, trim: true, default: 'per item', maxlength: 40 },
    kind: { type: String, enum: ['product', 'service'], default: 'product' },
    imageUrl: { type: String, trim: true, default: '' },
    durationMins: { type: Number, min: 0, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    business: this.business?.toString?.() ?? this.business,
    name: this.name,
    description: this.description,
    price: this.price,
    unit: this.unit,
    kind: this.kind,
    imageUrl: this.imageUrl,
    durationMins: this.durationMins,
    active: this.active,
    createdAt: this.createdAt,
  };
};

export const Product = mongoose.model('Product', productSchema);
