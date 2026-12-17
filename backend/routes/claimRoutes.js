
const express = require('express');
const router = express.Router();

const {
    createClaim,
    getItemClaims,
    updateClaimStatus
} = require('../controllers/claimController');

const { protect } =
    require('../middleware/authMiddleware');

router.post('/:itemId', protect, createClaim);
router.get('/:itemId', protect, getItemClaims);
router.patch('/:claimId', protect, updateClaimStatus);

module.exports = router;
