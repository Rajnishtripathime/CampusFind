
const getImageEmbedding = async (imageUrl) => {
    try {
        const response = await fetch(
            `${process.env.AI_SERVICE_URL}/embed`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    image_url: imageUrl
                }),
                signal: AbortSignal.timeout(30000)
            }
        );

        if (!response.ok) {
            throw new Error('AI service failed');
        }

        const data = await response.json();

        if (!Array.isArray(data.embedding) ||
            data.embedding.length === 0 ||
            !data.embedding.every(Number.isFinite)) {
            throw new Error('Invalid image embedding');
        }

        return data.embedding;

    } catch (error) {
        console.error('Embedding error:', error.message);
        return null;
    }
};

module.exports = getImageEmbedding;
