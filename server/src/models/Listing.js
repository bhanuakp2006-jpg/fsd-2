const mongoose = require("mongoose");

const categories = ["Books", "Electronics", "Furniture", "Clothing", "Other"];
const conditions = ["New", "Like new", "Good", "Fair"];

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  price: { type: Number, required: true, min: 0, max: 1000000 },
  category: { type: String, required: true, enum: categories },
  condition: { type: String, required: true, enum: conditions },
  imageUrl: { type: String, default: "", maxlength: 1000 },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isSold: { type: Boolean, default: false },
}, { timestamps: true });

listingSchema.index({ title: "text", description: "text" });

module.exports = { Listing: mongoose.model("Listing", listingSchema), categories, conditions };
