
const Item = require('../models/item');
const cloudinary = require('../config/cloudinary');
const getImageEmbedding = require('../utils/getImageEmbedding');

// IMAGE UPLOAD HELPER
const uploadImage = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'college-lost-found' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

// CREATE ITEM
const createItem = async (req, res) => {
    let uploadedImage;

    try {
        const {
            title,
            description,
            category,
            type,
            location,
            date
        } = req.body;

        if (!title || !description || !category ||
            !type || !location || !date || !req.file) {
            return res.status(400).json({
                success: false,
                message: 'All fields and image are required'
            });
        }

        if (!['lost', 'found'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid item type'
            });
        }

        const validDate = new Date(date);

        if (Number.isNaN(validDate.getTime()) ||
            validDate > new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid past or present date'
            });
        }

        uploadedImage = await uploadImage(req.file.buffer);

        const embedding = await getImageEmbedding(
            uploadedImage.secure_url
        );

        const item = await Item.create({
            title,
            description,
            category,
            type,
            location,
            date: validDate,
            owner: req.user._id,
            imageUrl: uploadedImage.secure_url,
            imagePublicId: uploadedImage.public_id,
            ...(embedding ? { embedding } : {})
        });

        res.status(201).json({
            success: true,
            message: 'Item posted successfully',
            item,
            aiReady: Boolean(embedding)
        });

    } catch (error) {
        if (uploadedImage?.public_id) {
            await cloudinary.uploader.destroy(
                uploadedImage.public_id
            ).catch(() => {});
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL ITEMS WITH SEARCH AND FILTERS
const getItems = async (req, res) => {
    try {
        const {
            type,
            category,
            search,
            location,
            page = 1,
            limit = 12
        } = req.query;

        const filter = { status: 'active' };

        if (type) filter.type = type;
        if (category) filter.category = category;

        if (location) {
            filter.location = {
                $regex: location,
                $options: 'i'
            };
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

        const [items, total] = await Promise.all([
            Item.find(filter)
                .populate('owner', 'name email college')
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            Item.countDocuments(filter)
        ]);

        res.json({
            success: true,
            items,
            pagination: {
                page: pageNumber,
                limit: pageSize,
                total,
                pages: Math.ceil(total / pageSize)
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE ITEM
const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('owner', 'name email college');

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        res.json({
            success: true,
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE ITEM
const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        if (item.owner.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You cannot update this item'
            });
        }

        const allowedFields = [
            'title',
            'description',
            'category',
            'location',
            'date'
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        await item.save();

        res.json({
            success: true,
            message: 'Item updated successfully',
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE ITEM
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        if (item.owner.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You cannot delete this item'
            });
        }

        if (item.imagePublicId) {
            await cloudinary.uploader.destroy(item.imagePublicId);
        }

        await item.deleteOne();

        res.json({
            success: true,
            message: 'Item deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem
};
