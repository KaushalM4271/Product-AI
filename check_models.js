const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        const models = await genAI.getGenerativeModel({ model: "gemini-pro" }); // Dummy init to access system? No, need ModelManager or similar?
        // Actually the SDK has no direct listModels on the client instance in some versions, but let's try the recommended way if possible.
        // Wait, the error message said "Call ListModels". In the REST API that's an endpoint. In the Node SDK...
        // simpler to just try a known working model like gemini-pro first?

        // Let's try to use the raw API or just test gemini-pro.
        console.log("Testing gemini-pro...");
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Test");
        console.log("gemini-pro works: " + result.response.text());

        console.log("Testing gemini-1.5-flash-001...");
        const model2 = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });
        const result2 = await model2.generateContent("Test");
        console.log("gemini-1.5-flash-001 works: " + result2.response.text());

    } catch (error) {
        console.error("Error:", error);
    }
}

listModels();
