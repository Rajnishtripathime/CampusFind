
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            'Electronics',
            'Documents',
            'Bags',
            'Clothing',
            'Accessories',
            'Books',
            'Other'
        ]
    },
    type: {
        type: String,
        enum: ['lost', 'found'],
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    imagePublicId: {
        type: String
    },
    location: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    embedding: {
        type: [Number],
        default: undefined,
        select: false
    },
    status: {
        type: String,
        enum: ['active', 'claimed', 'returned'],
        default: 'active'
    }
}, {
    timestamps: true
});

itemSchema.index({ type: 1, category: 1, status: 1 });

module.exports = mongoose.model('Item', itemSchema);
