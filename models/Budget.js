const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Budget', budgetSchema); 