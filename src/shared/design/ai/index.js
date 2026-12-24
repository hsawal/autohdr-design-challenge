import "./ai.css";

// Ports of Vercel AI Elements (https://github.com/vercel/ai-elements, Apache-2.0, see ./LICENSE).
export {
  PromptInput, PromptInputBody, PromptInputTextarea, PromptInputHeader, PromptInputFooter, PromptInputTools,
  PromptInputButton, PromptInputSubmit, PromptInputAttachments, PromptInputAttachment, PromptInputSlotPicker,
  usePromptInputAttachments,
} from "./PromptInput";
export { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, useSimulatedSteps } from "./Task";
export { Reasoning, ReasoningTrigger, ReasoningContent, useReasoning } from "./Reasoning";
export { Suggestions, Suggestion } from "./Suggestion";
export { Image as AiImage } from "./Image";
export { MessageActions, MessageAction, Actions, Action, ResultActions } from "./Actions";
// Loader and Shimmer live in GenerationLoading so there is one loading pattern.
export { Loader, Shimmer } from "../GenerationLoading";
