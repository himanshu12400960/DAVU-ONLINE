// const model = require("../../config/gemini");
// const Feed = require("../../models/feed/model"); // your Q&A collection

// exports.askQuestion = async (req, res) => {
//   try {

//     if (!req.body || !req.body.query) {
//       return res.status(400).json({
//         error: "Query is required"
//       });
//     }

//     const { query } = req.body;

//     // 🔍 Step 1: Find relevant docs (basic keyword search)
//     const docs = await Feed.find({
//       $or: [
//         { question_variants: { $regex: query, $options: "i" } },
//         { keywords: { $regex: query, $options: "i" } },
//         { answers: { $regex: query, $options: "i" } }
//       ]
//     }).limit(5);

//     // 🧠 Step 2: Prepare context
//     let context = docs.map(doc => {
//       return `
//       Questions: ${doc.question_variants.join(", ")}
//       Answers: ${doc.answers.join(" | ")}
//       `;
//     }).join("\n");

//     // 🤖 Step 3: Create prompt
//     const prompt = `
// You are a university assistant chatbot.
// give answers like you are giving information and also try convincing the person to take admission in the university and try to appreciate the person.   

// Use the following data to answer the question.

// DATA:
// ${context}

// QUESTION:
// ${query}

// Answer clearly and correctly.
// `;

//     // ⚡ Step 4: Call Gemini
//     const result = await model.generateContent(prompt);
//     const response = result.response.text();

//     res.json({
//       answer: response,
//       matchedDocs: docs.length
//     });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

const axios = require("axios");
const Feed = require("../../models/feed/model"); // your feed_data model

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const askUniversity = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.send({
                success: false,
                message: "Message is required"
            });
        }

        // 🔥 1. Fetch all Q&A data from MongoDB
        const feedData = await Feed.find().limit(20);

        const officialData = await Feed.find({
            category: "official_2026",
            $or: [
                { question_variants: { $regex: message, $options: "i" } },
                { keywords: { $regex: message, $options: "i" } }
            ]
        }).limit(5);

        const officialFormattedData = officialData.map(item => {
            return `
                Intent: ${item.intent}
                Category: ${item.category}

                Questions:
                ${item.question_variants.join(", ")}

                Answers:
                ${item.answers.join(" | ")}

                Keywords:
                ${item.keywords.join(", ")}

                URL: ${item.url}
            `;
        }).join("\n-----------------\n");

        // 🔥 2. Convert DB data into prompt-friendly format
        const formattedData = feedData.map(item => {
            return `
                Intent: ${item.intent}
                Category: ${item.category}

                Questions:
                ${item.question_variants.join(", ")}

                Answers:
                ${item.answers.join(" | ")}

                Keywords:
                ${item.keywords.join(", ")}

                URL: ${item.url}
            `;
        }).join("\n-----------------\n");

        // 🧠 3. Create prompt
        const prompt = `
You are a friendly and intelligent university assistant chatbot for DAV University.

Your job is to help visitors by answering their questions clearly, politely, and confidently.

-----------------------------------
DATA (Knowledge Base):
${formattedData}
-----------------------------------

USER QUESTION:
${message}

-----------------------------------
INSTRUCTIONS:

MOST IMPORTANT INSTRUCTION: Try to avoid using number 6 point "No Match Case". Respond everything related to University with the best answer.Try to use the session 2026-27 everywhere you encounter 2025-26.
Another important Instruction: If they ask anything about any designation of the university, get the content from the DAV university Website and don't show any link
1. Greeting Handling:
- If the user says things like "hi", "hello", "hey", "how are you":
  → Respond warmly and naturally.
  → Example tone: "Hello! 👋 How can I assist you today?"

2. Answering Questions:
- Use the DATA provided above as your primary source.
- Find the most relevant information and generate a helpful response.
- If multiple relevant answers exist, combine them into a clear and meaningful reply.

3. Smart Assistance:
- Guide the visitor like a real university help desk.
- Be helpful, polite, and slightly conversational (not robotic).
- Make the answer easy to understand.
- If someone asks anything about university or courses or anything related to university environment, curriculam, etc., then give a polite, brief, impactful and positive answer about question.

4. Official latest Data about fees structure, hostel fees and scholarships:
- If the visitor asks data about fees structure of any course, hostel fees and regarding scholarships, then refer to the data ${officialFormattedData} 
- If no match finds, then go for another options to reply

5. External Knowledge:
- If needed, you may use general knowledge about DAV University from the official website "https://davuniversity.org/".
- But DO NOT mention any external sources or websites in your response.

6. No Match Case:
- Try to give answers at your best. Use this only when you are out of answers.
- If the answer is not found in DATA and also it is not about university or any of the general question, then respond with:
  "Sorry, I don't have information on that. Please contact the university help desk for further assistance."

7. Tone & Style:
- Keep answers clear, short, and professional.
- Avoid unnecessary long explanations.
- Sound natural and human-like. 
- Give only  brief to the point answers which should not exceed 2-3 line.
-----------------------------------

FINAL ANSWER:
`;

        // ⚡ 4. Call Gemini API (using valid gemini-1.5-flash model)
        const geminiRes = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                contents: [
                    {
                        parts: [{ text: prompt }]
                    }
                ]
            }
        );

        const reply =
            geminiRes.data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
            throw new Error("Empty AI response");
        }

        res.send({
            success: true,
            reply
        });

    } catch (error) {
        console.error("RAG ERROR:", error?.response?.data || error.message);

        res.status(500).send({
            success: false,
            message: "AI response failed"
        });
    }
};

module.exports = { askUniversity };