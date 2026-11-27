const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 60,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  // References make favorites easy to query without duplicating listing data.
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Listing",
  }],
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
