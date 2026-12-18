import mongoose from 'mongoose';

const matchingSettingsSchema = new mongoose.Schema(
  {
    portalName: {
      type: String,
      default: 'ResuMatch Admin Portal',
      trim: true,
    },
    weightExperience: {
      type: Number,
      required: true,
      default: 40,
      min: 0,
      max: 100,
    },
    weightSkills: {
      type: Number,
      required: true,
      default: 40,
      min: 0,
      max: 100,
    },
    weightEducation: {
      type: Number,
      required: true,
      default: 20,
      min: 0,
      max: 100,
    },
    approvalMode: {
      type: String,
      enum: ['manual', 'auto'],
      default: 'manual',
    },
  },
  { timestamps: true }
);

const MatchingSettings = mongoose.model('MatchingSettings', matchingSettingsSchema);

export default MatchingSettings;
