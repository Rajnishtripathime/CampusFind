const getImageEmbedding = async (imageUrl) => {
    try {
        const aiServiceUrl = process.env.AI_SERVICE_URL;

        if (!aiServiceUrl) {
            throw new Error('AI_SERVICE_URL is not configured');
        }

        const response = await fetch(
            `${aiServiceUrl.replace(/\/+$/, '')}/embed`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    image_url: imageUrl
                }),
                signal: AbortSignal.timeout(120000)
            }
        );

        if (!response.ok) {
            throw new Error(
                `AI service failed: ${response.status}`
            );
        }

        const data = await response.json();

        if (
            !Array.isArray(data.embedding) ||
            data.embedding.length !== 512 ||
            !data.embedding.every(Number.isFinite)
        ) {
            throw new Error('Invalid image embedding');
        }

        return data.embedding;

    } catch (error) {
        console.error('Embedding error:', error.message);
        return null;
    }
};

module.exports = getImageEmbedding;