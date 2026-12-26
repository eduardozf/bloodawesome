import { llms, text } from "../lib/markdown"
export const GET = () => text(llms(), "text/plain")
