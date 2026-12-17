
const express = require('express');
const multer = require('multer');

const router = express.Router();

const {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem
} = require('../controllers/itemController');

const { findMatches } =
    require('../controllers/matchController');

const { protect } =
    require('../middleware/authMiddleware');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            return cb(new Error('Only JPG, PNG and WEBP images are allowed'));
        }

        cb(null, true);
    }
});

router.get('/', getItems);
router.get('/:id/matches', protect, findMatches);
router.get('/:id', getItemById);

router.post('/', protect, upload.single('image'), createItem);
router.put('/:id', protect, updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
