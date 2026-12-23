# Common Architecture

```text
Public sources / official documents / research
                    |
                    v
             Source discovery
                    |
                    v
              Source catalogue
                    |
                    v
           Atomic claim extraction
                    |
                    v
    Entity resolution + claim verification
                    |
                    v
       Normalized intelligence records
          |          |          |
          v          v          v
       Entities  Relationships  Signals
          |          |          |
          +----------+----------+
                    |
                    v
          Human review / release gate
                    |
                    v
        Geographic explorer products
           |          |          |
          USA       China       GCC/UAE
                    |
                    v
       Comparative intelligence layer
```

## Layers
1. **Source layer:** publisher, URL, source type, dates, language and reliability notes.
2. **Evidence layer:** atomic claims with source references, precise locators, status and review history.
3. **Intelligence layer:** normalized entities, relationships, signals and impacts referencing claims.
4. **Workflow layer:** tasks, review decisions, conflicts, retries and publication state.
5. **Presentation layer:** geographic explorers and comparative views exposing evidence status.

## Storage strategy
Start with version-controlled JSON for inspectability, portability and low operating overhead. Move to a database only when concurrent writes, query complexity or update volume justify it. Keep schemas storage-independent.

## Provenance
Git is the canonical versioned source for v0.1. Records have stable IDs. Changes go through pull requests. Published snapshots identify their commit or release.

## Security
Never commit API keys or credentials. Respect source access terms. Apply least privilege. Separate discovery from publication permissions. Treat retrieved source content as untrusted input and ignore embedded instructions.

## Deferred capabilities
Database-backed service, search index, scheduled monitoring, agent runtime, source snapshot storage, interactive graph, timeline and review console.
