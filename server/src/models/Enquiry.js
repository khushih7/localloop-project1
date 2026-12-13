import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message should be at least 10 characters'],
      maxlength: 1000,
    },
    status: { type: String, enum: ['new', 'read', 'replied', 'closed'], default: 'new' },
  },
  { timestamps: true }
);

enquirySchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    business: this.business?.toString?.() ?? this.business,
    name: this.name,
    email: this.email,
    phone: this.phone,
    message: this.message,
    status: this.status,
    createdAt: this.createdAt,
  };
};

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
