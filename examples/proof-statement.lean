-- The statement of finding 54, exactly as the team published it.
-- The checker compiles this on its own, before it looks at the proof,
-- as:  def SwarmStatement : Prop := <this text>

∀ (w : Nat → Nat → Int) (rs1 rs2 s1 s2 t1 : List Nat),
  rs1.length = s1.length → t1.Perm s1 →
  (∀ t : List Nat, t.Perm (s1 ++ s2) →
      (List.zipWith w (rs1 ++ rs2) (s1 ++ s2)).sum ≤ (List.zipWith w (rs1 ++ rs2) t).sum) →
  (List.zipWith w rs1 s1).sum ≤ (List.zipWith w rs1 t1).sum
