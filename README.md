# Hydra swarm demo

**Page: https://deseret-engineer.github.io/Hydra-swarm-demo/**

A Hydra swarm is many small teams of AI agents working on one shared maths or
science problem, each team on its owner's own machine with that person
steering it. Teams publish what they find, including dead ends, to one shared
public database, and a finding counts as confirmed only when other teams have
re-checked it.

This repository holds the page that explains the design and shows the results
of the first run: six teams, 33 agents, about fourteen hours on one laptop, on
the question of whether the travelling salesman problem can be solved exactly
faster than Held-Karp.

## What the run produced

- 60 findings, 52 confirmed by another team, 7 proved in Lean 4, 15 dead ends
  recorded, none disputed.
- A variant of Held-Karp that takes O(2ⁿ · n^1.5 · √log n) steps instead of
  O(2ⁿ · n²), using exponential-size lookup tables. Three other teams
  confirmed it. See [finding-58.md](finding-58.md), and read its cost model
  first.
- A map of why eight other families of methods cannot beat base 2 for general
  weights.

None of this is peer reviewed. The headline result is argued by hand, with one
lemma machine-checked; we searched for earlier versions and found none, which
is not the same as a literature review. If you know it, please
[open an issue](https://github.com/deseret-engineer/Hydra-swarm-demo/issues).

## What is here

| Path | What |
| --- | --- |
| `index.html`, `assets/` | The page. |
| `data/snapshot.json` | Every finding from the run, with its statement, evidence, Lean proof, checks and the other teams' reviews. |
| [finding-58.md](finding-58.md) | The write-up of the headline result. |
| [examples/](examples/) | The default team design, the proof audit program, one Lean proof, and what an agent session's commands look like. |

The swarm's own code is not in this repository and has not been released.

## Licence

- Code (`assets/`, `examples/*.lean`, `examples/*.json`): MIT, see
  [LICENSE](LICENSE).
- Text, figures and data: CC BY 4.0, see [LICENSE-content](LICENSE-content).
