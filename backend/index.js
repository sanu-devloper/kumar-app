// index.js
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

// App setup
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not defined in .env");
    }

    const conn = await mongoose.connect(process.env.MONGO_URL);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

// Random image generator
const getRandomImageUrl = () => {
  const images = [
    "https://picsum.photos/300/250?random=1",
    "https://picsum.photos/300/250?random=2",
    "https://picsum.photos/300/250?random=3",
    "https://picsum.photos/300/250?random=4",
    "https://picsum.photos/300/250?random=5",
  ];
  return images[Math.floor(Math.random() * images.length)];
};

// Product Schema & Model
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, default: getRandomImageUrl },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

// Seed initial products
const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      const initialProducts = [
        { name: "Wireless Headphones", description: "High-quality wireless headphones with noise cancellation.", price: 120.99 },
        { name: "Running Shoes", description: "Comfortable and lightweight running shoes for daily workouts.", price: 89.99 },
        { name: "Smart Watch", description: "Smart watch with heart rate monitor and fitness tracking.", price: 199.99 },
        { name: "Coffee Maker", description: "Automatic coffee maker with programmable timer.", price: 79.99 },
        { name: "Leather Wallet", description: "Premium leather wallet with multiple card slots.", price: 49.99 },
      ];
      await Product.insertMany(initialProducts);
      console.log("✅ Initial products added to the database");
    }
  } catch (error) {
    console.error("❌ Error seeding products:", error.message);
  }
};

// API Routes
app.get("/api/getProducts", async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/registerdata", async (req, res) => {
  try {
    const { name, description, price, image } = req.body;

    if (!name || !description || !price) {
      return res.status(400).json({ success: false, message: "Name, description, and price are required" });
    }

    const product = new Product({ name, description, price, image });
    await product.save();

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/productUpdate/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid product ID" });

    const { name, description, price, image } = req.body;
    const product = await Product.findByIdAndUpdate(req.params.id, { name, description, price, image }, { new: true });

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete("/api/productDelete/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend/build")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
});

// Start server and seed DB
connectDB().then(() => {
  seedProducts();
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
