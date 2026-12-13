import mongoose from 'mongoose';

const viewEventSchema = new mongoose.Schema({
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  createdAt: { type: Date, default: Date.now, index: true },
});

export const ViewEvent = mongoose.model('ViewEvent', viewEventSchema);
