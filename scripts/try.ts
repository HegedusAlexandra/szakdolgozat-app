import { askLlm } from "../lib/llm";

askLlm("Answer in one word.", "What is the capital of Hungary?").then(console.log);