
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const jwt = require("jsonwebtoken");

const Darshan = require("./models/Darshan");
const Traffic = require("./models/Traffic");
const Bus = require("./models/Bus");
const Hospital = require("./models/Hospital");

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// ADMIN AUTHENTICATION MIDDLEWARE
// =====================================

function verifyAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Please login as admin"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login. Please login again."
        });
    }
}

// =====================================
// MONGODB CONNECTION
// =====================================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
    });

// =====================================
// ADMIN LOGIN API
// =====================================

app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            !process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_PASSWORD ||
            !process.env.JWT_SECRET
        ) {
            return res.status(500).json({
                success: false,
                message: "Admin authentication is not configured"
            });
        }

        if (
            username !== process.env.ADMIN_USERNAME ||
            password !== process.env.ADMIN_PASSWORD
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            {
                username: username,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.json({
            success: true,
            message: "Login successful",
            token: token
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

// =====================================
// HOME API
// =====================================

app.get("/", (req, res) => {
    res.send("TADA Smart City Dashboard API is running!");
});

// =====================================
// HEALTH API
// =====================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Backend is working!",
        database: mongoose.connection.readyState === 1
            ? "Connected"
            : "Disconnected"
    });
});

// =====================================
// MONGODB LOCATION API
// =====================================

app.get("/api/locations", async (req, res) => {
    try {
        const locations = await mongoose.connection
            .collection("locations")
            .find({})
            .toArray();

        res.json({
            success: true,
            count: locations.length,
            data: locations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// DARSHAN GET API
// =====================================

app.get("/api/darshan", async (req, res) => {
    try {
        const darshan = await Darshan.findOne().sort({
            lastUpdated: -1
        });

        res.json({
            success: true,
            data: darshan || {
                temple: "Tirumala Tirupati Devasthanams",
                status: "Awaiting Verified Update",
                waitingTime: null,
                queueStatus: "Not Updated",
                source: "No verified update available",
                lastUpdated: null
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DARSHAN POST API - ADMIN ONLY


// GET ALL DARSHAN RECORDS - ADMIN ONLY
app.get("/api/darshan/all", verifyAdmin, async (req, res) => {
    try {
        const records = await Darshan.find().sort({
            lastUpdated: -1
        });

        res.json({
            success: true,
            data: records
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// EDIT DARSHAN RECORD - ADMIN ONLY
app.put("/api/darshan/:id", verifyAdmin, async (req, res) => {
    try {
        const updated = await Darshan.findByIdAndUpdate(
            req.params.id,
            {
                ...req.body,
                lastUpdated: new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Darshan record not found"
            });
        }

        res.json({
            success: true,
            message: "Darshan record updated successfully",
            data: updated
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE DARSHAN RECORD - ADMIN ONLY
app.delete("/api/darshan/:id", verifyAdmin, async (req, res) => {
    try {
        const deleted = await Darshan.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Darshan record not found"
            });
        }

        res.json({
            success: true,
            message: "Darshan record deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// TRAFFIC GET API
// =====================================

app.get("/api/traffic", async (req, res) => {
    try {
        const traffic = await Traffic.findOne().sort({
            lastUpdated: -1
        });

        res.json({
            success: true,
            data: traffic || {
                route: "Alipiri to Tirumala",
                trafficStatus: "Awaiting Verified Update",
                travelTime: null,
                source: "No verified traffic update available",
                lastUpdated: null
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// TRAFFIC POST API - ADMIN ONLY

app.post("/api/traffic", verifyAdmin, async (req, res) => {
    try {
        const traffic = await Traffic.create({
            ...req.body,
            lastUpdated: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Traffic information saved successfully",
            data: traffic
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// BUS GET API
// =====================================

app.get("/api/bus", async (req, res) => {
    try {
        const bus = await Bus.findOne().sort({
            lastUpdated: -1
        });

        res.json({
            success: true,
            data: bus || {
                route: "Tirupati to Tirumala",
                busStatus: "Awaiting Verified Update",
                nextBus: null,
                source: "No verified APSRTC schedule available",
                lastUpdated: null
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// BUS POST API - ADMIN ONLY

app.post("/api/bus", verifyAdmin, async (req, res) => {
    try {
        const bus = await Bus.create({
            ...req.body,
            lastUpdated: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Bus information saved successfully",
            data: bus
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// HOSPITAL GET API
// =====================================

app.get("/api/hospitals", async (req, res) => {
    try {
        const hospitals = await Hospital.find().sort({
            lastUpdated: -1
        });

        res.json({
            success: true,
            data: {
                hospitals: hospitals,
                emergencyNumber: "108",
                source: hospitals.length > 0
                    ? "MongoDB hospital records"
                    : "No hospital records available"
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// HOSPITAL POST API - ADMIN ONLY

app.post("/api/hospitals", verifyAdmin, async (req, res) => {
    try {
        const hospital = await Hospital.create({
            ...req.body,
            lastUpdated: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Hospital information saved successfully!",
            data: hospital
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

 // =====================================
 // ADMIN ANALYTICS API
 // =====================================

app.get("/api/admin/analytics", verifyAdmin, async (req, res) => {
    try {
        const [
            totalLocations,
            totalDarshan,
            totalTraffic,
            totalBuses,
            totalHospitals
        ] = await Promise.all([
            mongoose.connection.collection("locations").countDocuments(),
            Darshan.countDocuments(),
            Traffic.countDocuments(),
            Bus.countDocuments(),
            Hospital.countDocuments()
        ]);

        res.json({
            success: true,
            totalLocations,
            totalDarshan,
            totalTraffic,
            totalBuses,
            totalHospitals
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


/* ================================
   TRAFFIC MANAGEMENT - CRUD
================================ */

// View all traffic records
app.get("/api/traffic/all", verifyAdmin, async (req, res) => {
    try {
        const records = await Traffic.find().sort({ lastUpdated: -1 });
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Edit traffic record
app.put("/api/traffic/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Traffic.findByIdAndUpdate(
            req.params.id,
            {
                ...req.body,
                lastUpdated: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({ message: "Traffic record not found" });
        }

        res.json({
            message: "Traffic record updated successfully",
            record
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete traffic record
app.delete("/api/traffic/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Traffic.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({ message: "Traffic record not found" });
        }

        res.json({ message: "Traffic record deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


/* ================================
   BUS MANAGEMENT - CRUD
================================ */

// View all bus records
app.get("/api/bus/all", verifyAdmin, async (req, res) => {
    try {
        const records = await Bus.find().sort({ lastUpdated: -1 });
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Edit bus record
app.put("/api/bus/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Bus.findByIdAndUpdate(
            req.params.id,
            {
                ...req.body,
                lastUpdated: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({ message: "Bus record not found" });
        }

        res.json({
            message: "Bus record updated successfully",
            record
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete bus record
app.delete("/api/bus/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Bus.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({ message: "Bus record not found" });
        }

        res.json({ message: "Bus record deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


/* ================================
   HOSPITAL MANAGEMENT - CRUD
================================ */

// View all hospital records
app.get("/api/hospitals/all", verifyAdmin, async (req, res) => {
    try {
        const records = await Hospital.find().sort({ lastUpdated: -1 });
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Edit hospital record
app.put("/api/hospitals/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Hospital.findByIdAndUpdate(
            req.params.id,
            {
                ...req.body,
                lastUpdated: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({ message: "Hospital record not found" });
        }

        res.json({
            message: "Hospital record updated successfully",
            record
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete hospital record
app.delete("/api/hospitals/:id", verifyAdmin, async (req, res) => {
    try {
        const record = await Hospital.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({ message: "Hospital record not found" });
        }

        res.json({ message: "Hospital record deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
