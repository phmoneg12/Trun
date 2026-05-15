# Project Story

* **About the project**

## Inspiration
The inspiration behind this project stems from the need of educational institutions to provide quick, accurate, and customized information to their students and parents. Many schools struggle to maintain 24/7 support or struggle with generic bots that don't know their specific policies. We wanted to build a zero-cost, easily embeddable chatbot system that leverages private school data to answer queries seamlessly, providing a premium experience for site visitors.

## What it does
Our project is a custom chatbot system tailored for schools. It provides a user-friendly Dashboard where administrators can upload their internal data (like admission scores, faculty info, and school rules). The system then uses Retrieval-Augmented Generation (RAG) to answer user questions based exclusively on this private data. If a question falls outside the school's provided knowledge, it seamlessly falls back to Web Search to find the answer. The chatbot is designed to be easily embedded into any school's existing website using a single `<script>` tag.

## How we built it
We adopted a full-stack architecture utilizing **Next.js 14**, **Tailwind CSS**, and **Shadcn UI** to build a modern and intuitive management dashboard.

The core AI engine uses a dual-model approach:
1. **Vectorization**: School data is chunked, embedded using models like HuggingFace/BGE, and stored in a local Vector Database alongside SQLite for configurations.
2. **Retrieval**: We leverage the blazing-fast **Cerebras API** to extract, evaluate relevance, and summarize information from the vector store.
3. **Generation**: The **Gemini API** acts as the primary orchestrator. It receives the context from Cerebras, decides if Web Search tools are needed, and formulates a natural, friendly response.

To ensure stability, we built a robust `Session-Based` management system using `sessionStorage`, guaranteeing that every user's chat history is completely isolated.

## Challenges we ran into
One of the most significant challenges was ensuring the embedded Chatbot Widget wouldn't conflict with the CSS of the host website. We overcame this by isolating the widget's styles using Shadow DOM or iframe injection. Another major hurdle was the "cache bleeding" issue where users refreshing the page might see others' data; this was resolved by implementing strict session ID generation on the client side.

## Accomplishments that we're proud of
We are particularly proud of our hybrid AI pipeline. Combining the sheer speed of Cerebras for retrieval tasks with the reasoning and tool-use capabilities of Gemini allowed us to create a highly responsive, intelligent, and cost-effective chatbot. The seamless script integration is also a major win, making it as easy to install as Google Analytics.

## What we learned
We gained deep insights into building production-ready RAG systems, managing vector databases, and the complexities of distributing embeddable web widgets. We also learned how to effectively chain different LLM APIs to optimize for both speed and reasoning quality.

## What's next
For the next phase, we plan to migrate the local Vector DB and SQLite to a scalable cloud solution like **Supabase (Postgres + pgvector)** for production readiness. We also plan to introduce advanced analytics in the dashboard, allowing schools to track the most frequently asked questions and improve their knowledge base over time.

---

* **Built with**

Next.js, Tailwind CSS, Shadcn UI, JavaScript, SQLite, ChromaDB, Cerebras API, Gemini API, RAG, Web Search APIs.
