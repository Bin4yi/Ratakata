// Guard: automated tests must never call paid APIs.
process.env.DEMO_MODE = "true";
process.env.DEMO_NO_DELAY = "true";
delete process.env.GEMINI_API_KEY;
delete process.env.META_API_KEY;
delete process.env.OPENAI_API_KEY;
