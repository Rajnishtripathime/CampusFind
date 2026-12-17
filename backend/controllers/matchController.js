
const Item = require('../models/Item');

// COSINE SIMILARITY
const cosineSimilarity = (a, b) => {
    if (!a?.length || a.length !== b?.length) {
        return 0;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        magnitudeA += a[i] ** 2;
        magnitudeB += b[i] ** 2;
    }

    if (!magnitudeA || !magnitudeB) return 0;

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};

// FIND SIMILAR ITEMS
const findMatches = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .select('+embedding');

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        if (!item.embedding?.length) {
            return res.status(422).json({
                success: false,
                message: 'AI embedding is not available for this item'
            });
        }

        const oppositeType = item.type === 'lost'
            ? 'found'
            : 'lost';

        const candidates = await Item.find({
            type: oppositeType,
            status: 'active',
            category: item.category,
            _id: { $ne: item._id }
        }).select('+embedding')
          .populate('owner', 'name college');

        const matches = candidates
            .filter(candidate =>
                candidate.embedding?.length === item.embedding.length
            )
            .map(candidate => ({
                item: candidate,
                similarity: cosineSimilarity(
                    item.embedding,
                    candidate.embedding
                )
            }))
            .filter(match => match.similarity >= 0.70)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, 10);

        res.json({
            success: true,
            sourceItem: item._id,
            matches: matches.map(match => ({
                item: {
                    _id: match.item._id,
                    title: match.item.title,
                    description: match.item.description,
                    category: match.item.category,
                    type: match.item.type,
                    imageUrl: match.item.imageUrl,
                    location: match.item.location,
                    date: match.item.date,
                    owner: match.item.owner
                },
                similarity: Number(match.similarity.toFixed(4)),
                similarityPercentage: Math.round(
                    match.similarity * 100
                )
            }))
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { findMatches };
