const sdk: any = await import("@anthropic-ai/claude-agent-sdk");
const legacy = sdk.LEGACY_TOOL_NAME_ALIASES;
const builtin = sdk.BUILTIN_TOOL_NAMES;
console.log("aliases:", JSON.stringify(legacy));
console.log("builtin Task?", builtin.includes("Task"), "Agent?", builtin.includes("Agent"), "SendMessage?", builtin.includes("SendMessage"));
