
const mongoose = require("mongoose");

const busSchema = new mongoose.Schema({
    route: {
        type: String,
        default: "Tirupati to Tirumala"
    },
    busStatus: {
        type: String,
        required: true
    },
    nextBus: {
        type: String,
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

module.exports = mongoose.model("Bus", busSchema);
