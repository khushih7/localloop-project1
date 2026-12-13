import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, required: [true, 'Phone number is required'], trim: true, maxlength: 20 },
    serviceName: { type: String, required: [true, 'Service is required'], trim: true, maxlength: 100 },
    date: { type: String, required: [true, 'Date is required'] },
    time: { type: String, required: [true, 'Time is required'], trim: true, maxlength: 20 },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

appointmentSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    business: this.business?.toString?.() ?? this.business,
    customerName: this.customerName,
    email: this.email,
    phone: this.phone,
    serviceName: this.serviceName,
    date: this.date,
    time: this.time,
    notes: this.notes,
    status: this.status,
    createdAt: this.createdAt,
  };
};

export const Appointment = mongoose.model('Appointment', appointmentSchema);
