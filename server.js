const express = require("express");
const app = express();
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get("/", (req, res) => {
    res.send("Minecraft Real AI Builder Server is LIVE!");
});

app.post("/build", async (req, res) => {
    try {
        const prompt = req.body.prompt;
        if (!prompt) return res.status(400).json({ error: "No prompt provided" });
        if (!GEMINI_API_KEY) return res.status(500).json({ error: "GEMINI_API_KEY missing" });

        const systemInstruction = `You are a master Minecraft 3D Voxel Architect.
Convert the user's build request into a detailed 3D Minecraft structure using relative coordinates (x, y, z) where y=0 is ground level.
Rules:
1. Return ONLY valid JSON in this exact format: {"blocks":[{"x":0,"y":0,"z":0,"id":"minecraft:stone"}]}
2. Use valid Minecraft Bedrock block IDs (e.g., minecraft:white_concrete, minecraft:red_concrete, minecraft:gold_block, minecraft:quartz_block, minecraft:glowstone, minecraft:glass, minecraft:oak_planks, minecraft:stone_bricks, minecraft:black_concrete, minecraft:obsidian, minecraft:sea_lantern).
3. Make the structure recognizable, 3D, detailed, and well-proportioned (between 150 and 900 blocks).
4. Do NOT include markdown formatting or explanation text, ONLY raw JSON.`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                { text: `${systemInstruction}

Build request: ${prompt}` }
                            ]
                        }
                    ],
                    generationConfig: {
                        responseMimeType: "application/json",
                        temperature: 0.4
                    }
                })
            }
        );

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(rawText);

        res.json({ blocks: parsed.blocks || [] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate build" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AI Builder Bridge running on port ${PORT}`));
