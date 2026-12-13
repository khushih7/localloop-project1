import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    title: { type: String, required: [true, 'Offer title is required'], trim: true, maxlength: 90 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    discountLabel: { type: String, trim: true, maxlength: 30, default: '' },
    code: { type: String, trim: true, uppercase: true, maxlength: 24, default: '' },
    validUntil: { type: Date, required: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

offerSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    business: this.business?.toString?.() ?? this.business,
    title: this.title,
    description: this.description,
    discountLabel: this.discountLabel,
    code: this.code,
    validUntil: this.validUntil,
    active: this.active,
    createdAt: this.createdAt,
  };
};

export const Offer = mongoose.model('Offer', offerSchema);
