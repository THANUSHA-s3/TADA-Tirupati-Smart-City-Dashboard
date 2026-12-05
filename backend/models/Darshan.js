
const mongoose = require("mongoose");

const darshanSchema = new mongoose.Schema({
    temple: {
        type: String,
        default: "Tirumala Tirupati Devasthanams"
    },
    status: {
        type: String,
        required: true
    },
    waitingTime: {
        type: Number,
        default: null
    },
    queueStatus: {
        type: String,
        default: "Not Updated"
    },
    source: {
        type: String,
        required: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Darshan", darshanSchema);
