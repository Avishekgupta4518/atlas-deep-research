import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import llm from "./config/llm.js";
import webSearchTool from "./tools/WebSearchTool.js";
import fetchTool from "./tools/fetchTool.js";

const tools = [webSearchTool, fetchTool];

const llmWithTools = llm.bindTools(tools);

const llmRes = async (state) => {
  const response = await llmWithTools.invoke(state.messages);

  return {
    messages: [response],
  };
};

const toolNode = new ToolNode(tools);

const shouldContinue = (state) => {
  const lastMessage = state.messages[state.messages.length - 1];

  if (lastMessage.tool_calls?.length > 0) {
    return "toolNode";
  }

  return "__end__";
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("llm", llmRes)
  .addNode("toolNode", toolNode)
  .addEdge("__start__", "llm")
  .addConditionalEdges("llm", shouldContinue)
  .addEdge("toolNode", "llm")
  .compile();

export default graph;
