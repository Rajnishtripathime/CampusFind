
const Claim = require('../models/Claim');
const Item = require('../models/Item');

// CREATE CLAIM
const createClaim = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Claim message is required'
            });
        }

        const item = await Item.findById(req.params.itemId);

        if (!item || item.type !== 'found' ||
            item.status !== 'active') {
            return res.status(404).json({
                success: false,
                message: 'Available found item not found'
            });
        }

        if (item.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot claim your own item'
            });
        }

        const claim = await Claim.create({
            item: item._id,
            claimant: req.user._id,
            message
        });

        res.status(201).json({
            success: true,
            message: 'Claim submitted successfully',
            claim
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'You have already submitted a claim'
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET CLAIMS FOR AN ITEM OWNER
const getItemClaims = async (req, res) => {
    try {
        const item = await Item.findById(req.params.itemId);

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
                message: 'Not authorized'
            });
        }

        const claims = await Claim.find({
            item: item._id
        })
        .populate('claimant', 'name email college')
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// APPROVE OR REJECT CLAIM
const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid claim status'
            });
        }

        const claim = await Claim.findById(req.params.claimId)
            .populate('item');

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: 'Claim not found'
            });
        }

        if (claim.item.owner.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (claim.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'This claim has already been processed'
            });
        }

        if (status === 'approved') {
            const updatedItem = await Item.findOneAndUpdate(
                {
                    _id: claim.item._id,
                    status: 'active'
                },
                {
                    status: 'claimed'
                },
                { new: true }
            );

            if (!updatedItem) {
                return res.status(409).json({
                    success: false,
                    message: 'Item is no longer available'
                });
            }
        }

        claim.status = status;
        await claim.save();

        res.json({
            success: true,
            message: `Claim ${status} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createClaim,
    getItemClaims,
    updateClaimStatus
};
