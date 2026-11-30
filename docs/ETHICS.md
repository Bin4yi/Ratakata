# Ethics, privacy and safety

Ratakata serves rural makers — many of them women and first-time exporters — who may have low digital literacy and little room for financial loss. Our design choices follow from that.

## Principles

1. **The AI prepares, the human approves.** No listing, reply, poster or animated post is published, sent or downloaded until the maker taps *Approve*. Every draft keeps a history (created → edited → approved/rejected). The app never sends a message to a buyer; it only copies an approved reply.
2. **Ideas, not guarantees.** Discover always shows "These are ideas to explore, not guarantees. Start small." Cost and price ranges are labelled as team estimates.
3. **No invented facts.** Trade numbers come from UN Comtrade with the year shown; laws, fees and procedures come only from the cited knowledge base. The coach says "I don't know, please ask the EDB" when its sources do not contain the answer. Unverified sources are labelled.
4. **No fake product images.** Posters use the maker's real photo with text drawn in code. AI images are used only for illustrations and the mascot, and never show a product for sale. The Kamala demo photo is a code-drawn pattern labelled "DEMO PHOTO".
5. **Synthetic data is labelled.** The scam evaluation set and the demo story are marked synthetic/fictional.

## Consent and data minimisation

- Onboarding tells the maker, in their language, that photos are used only to suggest ideas and write the listing, and can be deleted at any time.
- Photos are compressed on the phone (≤1280 px) and sent only for the request that needs them. They are **not stored on the server**. Poster images stay in the phone's IndexedDB.
- The server keeps only what co-op officers and the evaluation need: name, district, product titles, step progress, draft text and approval events, and AI call metadata (no prompts, no keys).
- Voice input is not built yet; if added, the same rules apply (process, don't store).
- "Delete all my data on this phone" in Settings clears local data and queues a server-side delete of the user.
- PINs are hashed (scrypt + salt). Demo accounts are **not** real authentication (see DECISIONS.md).

## Respect and representation

- Only craft and nature motifs: no religious figures, Buddha images, temples, the national flag, the Sinha lion or Vesak imagery. Every image prompt forbids religious symbols, flags, logos and text.
- People illustrations ask for diverse Sri Lankans (Sinhala, Tamil, Muslim; women and men; young and old) in everyday work clothes, depicted with dignity — never as objects of pity.
- Three languages are first-class; Sinhala is the default.

## Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI recommends a product that does not sell | Medium | Medium (time, small money) | Candidates come from real demand data; "start small" notice; first step is one sample; difficulty and time shown |
| Coach gives a wrong legal/fee answer | Low–Medium | High | Answers only from cited passages; citation chips; "I don't know" fallback; unsourced topics never answered; team must verify sources |
| Scam message rated low risk | Medium | High (loss of goods/money) | Rules + AI, final = higher of the two; recall target ≥ 0.9; high-risk screen says stop and talk to the co-op officer; reply drafts never agree to overpayment, agents or fees |
| Genuine buyer flagged as scam | Medium | Low–Medium (lost sale) | Reasons shown in simple words so the maker can judge; Medium ≠ block |
| Listing overstates the product | Low | Medium (returns, trust) | Prompt forbids unverifiable claims (organic, certified, sizes not given); maker sees a translation before approving and can edit |
| Price too low (maker loses money) | Medium | Medium | Deterministic calculator includes labour, fees and margin; break-even shown; exchange rate and date visible and editable |
| Photos or data exposed | Low | Medium | Photos not stored server-side; keys only in Secret Manager; HTTPS on Cloud Run; minimal server data |
| AI provider outage at a demo or in the field | Medium | Medium | Meta → OpenAI → demo fixtures; offline fixtures on the phone |
| Bias toward makers with more materials or Sinhala users | Medium | Medium | Full si/ta/en support; multilingual retrieval; officer mode helps less digital makers; evaluation sheets include Tamil-majority districts |
| Over-reliance on AI | Medium | Medium | Golden rule on every AI screen; editable drafts; officer in the loop for high-risk cases |
| Trade data misread (world imports ≠ guaranteed buyers) | Medium | Low | Labelled "world import demand", source and year shown; consistent-reporter growth |
