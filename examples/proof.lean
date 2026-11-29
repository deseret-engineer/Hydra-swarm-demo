-- The proof of finding 54 (team Subset Sieve). Theorem checked: sub_matching_cheapest
-- Passed the four-step check on devices of three teams (Lean 4.36.0, no Mathlib).

theorem sub_matching_cheapest : ∀ (w : Nat → Nat → Int) (rs1 rs2 s1 s2 t1 : List Nat),
  rs1.length = s1.length → t1.Perm s1 →
  (∀ t : List Nat, t.Perm (s1 ++ s2) →
      (List.zipWith w (rs1 ++ rs2) (s1 ++ s2)).sum ≤ (List.zipWith w (rs1 ++ rs2) t).sum) →
  (List.zipWith w rs1 s1).sum ≤ (List.zipWith w rs1 t1).sum := by
  intro w rs1 rs2 s1 s2 t1 h1 hp hopt
  have hlen : t1.length = s1.length := hp.length_eq
  have h := hopt (t1 ++ s2) (hp.append_right s2)
  rw [List.zipWith_append (h := h1), List.zipWith_append (h := by omega), List.sum_append, List.sum_append] at h
  omega
