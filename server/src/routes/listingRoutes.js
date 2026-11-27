const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { Listing, categories, conditions } = require("../models/Listing");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function validImageUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_error) {
    return false;
  }
}

function validateListing(body) {
  const { title, description, price, category, condition, imageUrl = "" } = body;
  if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
    return "Title must be between 3 and 100 characters.";
  }
  if (typeof description !== "string" || description.trim().length < 10 || description.trim().length > 2000) {
    return "Description must be between 10 and 2,000 characters.";
  }
  if (price === "" || price === null || price === undefined || !Number.isFinite(Number(price)) || Number(price) < 0 || Number(price) > 1000000) {
    return "Enter a valid price between 0 and 1,000,000.";
  }
  if (!categories.includes(category)) return "Choose a valid category.";
  if (!conditions.includes(condition)) return "Choose a valid item condition.";
  if (typeof imageUrl !== "string" || imageUrl.length > 1000 || !validImageUrl(imageUrl.trim())) {
    return "Image URL must be a valid http or https address.";
  }
  return null;
}

function listingOutput(listing) {
  return {
    ...listing.toObject(),
    seller: listing.seller ? {
      _id: listing.seller._id,
      name: listing.seller.name,
      email: listing.seller.email,
    } : null,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, seller, favorites } = req.query;
    const filter = {};
    if (category && category !== "All") {
      if (!categories.includes(category)) return res.status(400).json({ message: "Choose a valid category." });
      filter.category = category;
    }
    if (seller) {
      if (!mongoose.isValidObjectId(seller)) return res.status(400).json({ message: "Seller ID is not valid." });
      filter.seller = seller;
    }
    if (search && typeof search === "string") {
      filter.title = { $regex: search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) {
        return res.status(400).json({ message: "Minimum price must be a non-negative number." });
      }
      if (maxPrice !== undefined && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) {
        return res.status(400).json({ message: "Maximum price must be a non-negative number." });
      }
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
      if (filter.price.$gte !== undefined && filter.price.$lte !== undefined && filter.price.$gte > filter.price.$lte) {
        return res.status(400).json({ message: "Minimum price cannot be greater than maximum price." });
      }
    }

    if (favorites === "true") {
      if (!req.cookies.marketplaceToken) return res.status(401).json({ message: "Please sign in to view your favorites." });
      let payload;
      try {
        payload = jwt.verify(req.cookies.marketplaceToken, process.env.JWT_SECRET);
      } catch (_error) {
        return res.status(401).json({ message: "Please sign in again to view your favorites." });
      }
      const user = await User.findById(payload.userId).select("favorites");
      if (!user) return res.status(401).json({ message: "Please sign in again to view your favorites." });
      filter._id = { $in: user.favorites };
    }

    const listings = await Listing.find(filter)
      .populate("seller", "name email")
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ listings: listings.map(listingOutput) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me/favorites", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("favorites");
    const listings = await Listing.find({ _id: { $in: user.favorites } })
      .populate("seller", "name email")
      .sort({ createdAt: -1 });
    return res.json({ listings: listings.map(listingOutput) });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "That listing ID is not valid." });
    const listing = await Listing.findById(req.params.id).populate("seller", "name email");
    if (!listing) return res.status(404).json({ message: "This listing could not be found." });
    return res.json({ listing: listingOutput(listing) });
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const problem = validateListing(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const listing = await Listing.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      price: Number(req.body.price),
      category: req.body.category,
      condition: req.body.condition,
      imageUrl: (req.body.imageUrl || "").trim(),
      seller: req.user._id,
    });
    await listing.populate("seller", "name email");
    return res.status(201).json({ listing: listingOutput(listing) });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "That listing ID is not valid." });
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "This listing could not be found." });
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only edit your own listings." });
    }
    const problem = validateListing(req.body);
    if (problem) return res.status(400).json({ message: problem });

    Object.assign(listing, {
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      price: Number(req.body.price),
      category: req.body.category,
      condition: req.body.condition,
      imageUrl: (req.body.imageUrl || "").trim(),
    });
    await listing.save();
    await listing.populate("seller", "name email");
    return res.json({ listing: listingOutput(listing) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "That listing ID is not valid." });
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "This listing could not be found." });
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own listings." });
    }
    await Listing.findByIdAndDelete(listing._id);
    await User.updateMany({ favorites: listing._id }, { $pull: { favorites: listing._id } });
    return res.json({ message: "Listing deleted." });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/sold", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "That listing ID is not valid." });
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "This listing could not be found." });
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only update your own listings." });
    }
    if (req.body.isSold !== undefined && typeof req.body.isSold !== "boolean") {
      return res.status(400).json({ message: "Sold status must be true or false." });
    }
    listing.isSold = req.body.isSold === undefined ? !listing.isSold : req.body.isSold;
    await listing.save();
    await listing.populate("seller", "name email");
    return res.json({ listing: listingOutput(listing) });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/favorite", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "That listing ID is not valid." });
    if (!(await Listing.exists({ _id: req.params.id }))) {
      return res.status(404).json({ message: "This listing could not be found." });
    }
    const user = await User.findById(req.user._id).select("favorites");
    const alreadySaved = user.favorites.some((id) => id.toString() === req.params.id);
    if (alreadySaved) {
      await User.updateOne({ _id: user._id }, { $pull: { favorites: req.params.id } });
    } else {
      await User.updateOne({ _id: user._id }, { $addToSet: { favorites: req.params.id } });
    }
    return res.json({ isFavorite: !alreadySaved });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
