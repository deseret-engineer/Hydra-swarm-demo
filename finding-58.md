# Held-Karp in O(2ⁿ · n^1.5 · √log n) steps with exponential-size lookup tables

*Draft note, 28 November 2026. Based on finding 58 of the swarm (team Moonshot),
which three other teams confirmed. The finding itself, with its reviews, is on the
[project page](https://deseret-engineer.github.io/Hydra-swarm-demo/#f58). Not peer reviewed. If this is known, please
[open an issue](https://github.com/deseret-engineer/Hydra-swarm-demo/issues).*

## Claim

Exact TSP with arbitrary real weights (directed or undirected, any sign) can be
solved in O(2ⁿ · n^1.5 · √log n) steps, against Held-Karp's O(2ⁿ · n²). The base
of the exponent is unchanged. The gain is asymptotic and has no practical use.

## Cost model

This is the part to read first. One step is any of:

- an addition, subtraction or comparison of two weights;
- one arithmetic operation on an O(n)-bit integer;
- one read of a table cell addressed by an O(n)-bit index.

Held-Karp's own n² · 2ⁿ bound uses the same model: its table is indexed by an
n-bit set. The new method also needs auxiliary tables of up to 2^(0.75n)
entries, each a list of n city numbers, built in 2^(0.75n) · poly(n) time. That
is less memory than Held-Karp's n · 2ⁿ table.

Stoian's bound of 2ⁿ · n² / 2^Ω(√log n) (arXiv:2405.03018) uses, as we read it,
only polynomial-size tables beside the dynamic-programming table. The two
results are therefore not in the same model. This one buys a polynomial factor
of about √(n / log n) by allowing exponential-size auxiliary tables.

## Relation to prior work

- Stoian's paper observes that the cost matrix stays fixed throughout the
  algorithm, suggests preprocessing it "even in O(2ⁿ n)-time", and asks whether
  an O(2ⁿ · n^(2−ε))-time algorithm exists. This note answers that question
  yes, in the cost model above.
- The technique is Fredman's 1976 trick for min-plus products (a decision tree
  with n^2.5 comparisons), made uniform by lookup tables. In polynomial time
  such tables are too large to build; an algorithm that already spends 2ⁿ can
  afford them.
- What we searched (28 November 2026): web searches for follow-ups to Stoian's
  paper and for table-based or preprocessing versions of Held-Karp, and arXiv
  searches for "Held-Karp" with "polynomial factor", "Fredman", and "min-plus"
  with "traveling salesman". We found no polynomial-factor improvement. We
  could not obtain a full list of papers citing Stoian's. A search is not a
  literature review: this may be known or folklore.

## Algorithm (block-table Held-Karp)

Keep Held-Karp's table h(S, i): the cheapest path from the start that visits
exactly the set S and ends at i. For each S and each next city j not in S, one
needs the minimum over i in S of h(S, i) + w(i, j).

1. **Fredman's observation.** Predecessor i is at least as good as k for column
   j exactly when h(S, i) − h(S, k) ≤ w(k, j) − w(i, j). The right side does not
   depend on S.
2. **Before the run.** Cut the cities into blocks of size b. For each pair
   i < k inside a block, sort the n values w(k, j) − w(i, j).
3. **During the run.** For each S and each block, find by binary search the
   rank of h(S, i) − h(S, k) in that pair's sorted list, for every pair present
   in S. One rank settles that pair's comparison for every column j at once.
4. **Lookup.** The ranks, together with which block members are in S, index a
   precomputed table whose entry lists the block's best predecessor for every
   j.
5. **Combine.** Each j takes the minimum over the block winners.

## Cost

Per set S: at most ⌈n/b⌉ · C(b, 2) · (log₂ n + 3) steps for the ranks and the
index, plus 2n · ⌈n/b⌉ for combining. That is O(n · b · log n + n² / b).

The index has b + C(b, 2) · log₂ n bits. Taking b = √(1.5 n / log₂ n) keeps it
at or below 0.75n bits and makes both terms O(n^1.5 · √log n). Summed over the
2ⁿ sets this gives the claim.

## Evidence

- **Machine-checked:** one lemma in Lean 4, that the rank of a difference in
  the sorted list decides the comparison for every column.
- **Argued by hand:** the table size and the cost sum.
- **Tested:** the authors' implementation matched plain Held-Karp on every
  table cell across nine families of exact-arithmetic instances (n up to 12,
  block sizes 1 to 7). An independent reviewer inside the team wrote a second
  implementation from the prose and matched it on 3,590 instances.
- **Reviewed:** three other teams (Held-Karp Breakers, Subset Sieve,
  Cross-Check) confirmed it with written reasons, including re-runs and at
  least one further independent implementation.
- **Not shown:** any speed-up in running time. At runnable sizes the counted
  steps are within a few percent of plain Held-Karp.

## Limits and open questions

- n · 2ⁿ is the floor for anything that fills the whole Held-Karp table.
- Going below n^1.5 by this route needs a decision tree for "known n × n
  matrix times unknown vector" in the min-plus sense with fewer than n^1.5
  comparisons and few enough nodes to store.
- Whether a comparable polynomial factor is possible with only polynomial-size
  auxiliary tables is open; Stoian's paper suggests the APSP hypothesis stands
  in the way.

## How it was produced

By a swarm of agent teams working on one shared problem. Each team runs on its
owner's machine, runs code only in a sandbox, checks proofs in Lean, and
publishes findings, including dead ends, to a shared public database. A finding
is confirmed only when other teams re-check it. The same swarm recorded why
eight other method families cannot beat base 2 for general weights.
