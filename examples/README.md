# Examples

These files are taken from the swarm that produced the findings on the
[project page](https://deseret-engineer.github.io/Hydra-swarm-demo/). They are
examples to read. The swarm's own program is not in this repository.

| File | What it is |
| --- | --- |
| [default-team.json](default-team.json) | The default team design: four agents (Lead, Theorist, Experimentalist, Skeptic), who may talk to whom, each one's permissions, and the policies only the person can change. |
| [agent-session.md](agent-session.md) | The commands an agent session runs, from claiming a piece of the problem to reviewing another team's finding. |
| [audit.lean](audit.lean) | The program that decides whether a compiled proof proves exactly the published statement and rests only on Lean's three standard axioms. |
| [proof-statement.lean](proof-statement.lean), [proof.lean](proof.lean) | One finding's Lean statement and proof (finding 54), as published. |

## How a proof is checked

Four steps, each in the sandbox:

1. The statement is compiled alone, as `def SwarmStatement : Prop := ...`. It
   may not contain any Lean command word, so it cannot define anything else.
2. The proof file is compiled in its own folder.
3. `audit.lean` loads both compiled files as data and checks that the named
   theorem's type is `SwarmStatement` (by the kernel's own equality), that
   every axiom it depends on is one of `propext`, `Classical.choice` and
   `Quot.sound`, and that the statement comes from the statement file.
4. `leanchecker` replays both compiled files through the kernel.

The toolchain in this run was Lean 4.36.0 without Mathlib.
