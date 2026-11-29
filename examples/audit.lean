import Lean
open Lean

/-!
Swarm proof audit. This file is written by the checker and never by an agent.

It loads the compiled statement and the compiled proof as data (nothing in
them is run) and decides one thing: does the named theorem prove exactly
`SwarmStatement`, resting on nothing beyond Lean's three standard axioms?

The statement was compiled on its own, before the proof was looked at, so
nothing in the proof file can change what it means.
-/

def allowed : List Name := [``propext, ``Classical.choice, ``Quot.sound]

/-- Every axiom the constants in `todo` depend on, directly or not.
    A name that cannot be found is reported as if it were an axiom. -/
partial def axiomsOf (env : Environment) (todo : List Name) (seen : NameSet) (acc : Array Name) : Array Name :=
  match todo with
  | [] => acc
  | c :: rest =>
    if seen.contains c then axiomsOf env rest seen acc else
    let seen := seen.insert c
    match env.find? c with
    | none => axiomsOf env rest seen (acc.push c)
    | some (.axiomInfo _) => axiomsOf env rest seen (acc.push c)
    | some info =>
      let used := info.type.getUsedConstants ++ (match info.value? (allowOpaque := true) with
        | some v => v.getUsedConstants
        | none => #[])
      axiomsOf env (used.toList ++ rest) seen acc

unsafe def main (args : List String) : IO UInt32 := do
  let thm := args[0]!.toName
  initSearchPath (← findSysroot) (args.drop 1 |>.map System.FilePath.mk)
  let env ← importModules #[{module := `Statement}, {module := `Proof}] {} (loadExts := false)
  let some stmtIdx := env.getModuleIdx? `Statement
    | do IO.println "FAIL the statement module is missing"; return 1
  let some proofIdx := env.getModuleIdx? `Proof
    | do IO.println "FAIL the proof module is missing"; return 1
  -- The statement file may define the statement and nothing else.
  let extra := env.constants.fold (fun (acc : Array Name) n _ =>
    if env.getModuleIdxFor? n == some stmtIdx && !(`SwarmStatement).isPrefixOf n then acc.push n else acc) #[]
  if !extra.isEmpty then
    IO.println s!"FAIL the statement defines more than the one proposition: {extra.toList}"; return 1
  -- The theorem must come from the proof file, which the kernel replays.
  if env.getModuleIdxFor? thm != some proofIdx then
    IO.println s!"FAIL {thm} is not defined in the proof file"; return 1
  let some stmt := env.find? `SwarmStatement
    | do IO.println "FAIL the statement did not compile to a proposition"; return 1
  let some sv := stmt.value?
    | do IO.println "FAIL the statement has no body"; return 1
  let some t := env.find? thm
    | do IO.println s!"FAIL the proof has no theorem named {thm}"; return 1
  match t with
  | .thmInfo _ => pure ()
  | _ => do IO.println s!"FAIL {thm} is not a theorem"; return 1
  match Kernel.isDefEq env {} t.type sv with
  | .ok true => pure ()
  | _ => do IO.println s!"FAIL {thm} does not prove the stated proposition"; return 1
  let axs := axiomsOf env [thm] {} #[]
  let bad := axs.toList.filter (fun a => !allowed.contains a)
  IO.println s!"AXIOMS {" ".intercalate (axs.toList.map toString)}"
  if bad.isEmpty then do IO.println "OK"; return 0
  else do IO.println s!"FAIL the proof rests on unproved assumptions: {bad}"; return 1
