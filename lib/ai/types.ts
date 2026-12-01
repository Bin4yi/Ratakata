export type Role = "system" | "user" | "assistant";
export interface Msg {
  role: Role;
  content: string;
}
export interface Usage {
  inputTokens?: number;
  outputTokens?: number;
}
export type ProviderName = "gemini" | "gemini-backup" | "meta" | "meta-backup" | "openai" | "demo";

export interface ChatInput {
  system: string;
  messages: Msg[];
  /** Images as data URLs (data:image/jpeg;base64,...). Attached to the last user message. */
  images?: string[];
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
  /** Reasoning effort for reasoning models: "minimal" for translation/writing, "low" for ranking and Q&A. */
  reasoning?: "minimal" | "low" | "medium";
  /** Only used by the demo provider: returns the fixture for this call. */
  demo?: () => unknown | Promise<unknown>;
  /** Abort signal so the router can enforce timeouts. */
  signal?: AbortSignal;
}

export interface ChatResult {
  text: string;
  usage?: Usage;
  provider: ProviderName;
  model: string;
  latencyMs: number;
}

export interface AIProvider {
  name: ProviderName;
  /** True when the provider has what it needs (e.g. an API key). */
  available(): boolean;
  model(): string;
  chat(input: ChatInput): Promise<ChatResult>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public status?: number,
    public retryable = false,
  ) {
    super(message);
  }
}

/** Debug info returned to the browser with every AI answer (never contains keys). */
export interface CallMeta {
  task: string;
  provider: ProviderName;
  model: string;
  latencyMs: number;
  fellBack: boolean;
  attempts: { provider: ProviderName; ok: boolean; error?: string; latencyMs: number }[];
  promptVersion: string;
}
