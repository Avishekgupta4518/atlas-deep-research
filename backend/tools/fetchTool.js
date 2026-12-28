import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import { z } from "zod";

const fetchTool = tool(
  async ({ url }) => {
    const response = await ateve.fetch(url);
    return response;
  },
  {
    name: "fetch_url",
    description: "Fetch and retrieve the content of a webpage from a given URL.",
    schema: z.object({
      url: z.string().url().describe("The URL of the webpage to fetch"),
    }),
  }
);

export default fetchTool;