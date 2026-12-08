---
title: "Searchable experiment records at TUM AIS"
summary: "Project-scoped retrieval and traceable data for construction robotics"
coverImage: "/assets/experience.svg"
order: -4
---

I built a system that lets construction robotics researchers document experiments and ask questions about sensor readings, audio recordings, and video data. The work focused on keeping answers tied to the right project and on preserving links back to the original files.

### How it works

The Python ingestion pipeline links experiment records to source files and exports MLCommons Croissant metadata as JSON-LD. A FastAPI service uses SPARQL to retrieve records from a project-scoped RDF knowledge graph. An Ollama-hosted model uses those records to ground its answers.

### How I checked it

I verified data types, values, and attributes across **225 reconstructed HDF5 datasets**. I also tested retrieval with two identically named projects containing different records. Returning a plausible answer from the wrong project counted as a failure.
