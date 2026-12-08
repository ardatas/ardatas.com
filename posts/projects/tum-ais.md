---
title: "AI Systems at TUM AIS"
summary: "Context-aware LLMs, RAG, and ontologies"
coverImage: "/assets/experience.svg"
order: -4
highlights:
  - "Building AI systems with context-aware LLMs, retrieval-augmented generation (RAG), and ontologies."
---

I work on a retrieval-augmented assistant for manufacturing research at TUM AIS. An ontology describes the relationships in an experimental campaign. A Python pipeline turns campaign records into a graph that the assistant can query.

The retrieval layer selects graph context for a question and passes it to a language model served through Ollama. Keeping graph generation separate from model inference lets us test retrieval against campaign data independently of the model server.
