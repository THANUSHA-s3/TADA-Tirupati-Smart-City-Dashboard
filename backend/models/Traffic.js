
const mongoose = require("mongoose");

const trafficSchema = new mongoose.Schema({
    route: {
        type: String,
        default: "Alipiri to Tirumala"
    },
    trafficStatus: {
        type: String,
        required: true
    },
    travelTime: {
        type: Number,
        default: null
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

module.exports = mongoose.model("Traffic", trafficSchema);
