# DSA Mission-ID Freeze, Backward-Compatibility & Migration Map

**Branch audited:** `spring/dsa-course-overhaul` vs production `main`  
**Scope:** Read-only ID inventory, backward-compatibility analysis, private answer-vault parity audit, and orphan check across `pyquest/packs/dsa/`, `pyquest/engine/`, `pyquest/supabase-schema.sql`, and `tools/platform-tests/db-sql/`.  
**Security note:** Zero secrets, private answer keys, reference solutions, or class codes appear in this document.

---

## 1. Executive Summary & Live Production Database Reality

A read-only audit of live production Supabase (`pyquest-platform`, ref `zyplkmcsyuszichysxvf`, Postgres 17.12, `eu-central-1`, `ACTIVE_HEALTHY`) established the exact production baseline:

| Production Area | Live Count | Migration Impact |
|---|---:|---|
| **All 18 Student Progress / Grade / Reward Tables** (`students`, `class_memberships`, `attempts`, `challenge_attempts`, `checkpoint_attempts`, `checkpoints`, `diagnostic_results`, `grades`, `league_evidence`, `mastery`, `player_progress`, `project_assignments`, `project_step_submissions`, `project_demo_draws`, `project_data_drops`, `review_activity`, `reward_claims`, `xp_migration_audit`) | **0 rows** | **Zero live student rows at risk today** — enables a clean ID cutover without live student data loss. Strategy for **>0 student rows** is also specified in Section 5 as a contingency if any student enrolls before cutover. |
| **Courses & Classes** | `3` courses (`cp1`, `cp2`, `dsa`), `2` active Spring 2027 PIN classes (`CP2`, `DSA`), `3` `review_grants`, `1` teacher role | Unchanged; zero schema changes required. |
| **DSA `teacher_answer_keys` (Private Vault)** | **82** live rows (old W1–W4 + 8 diagnostic; **0** W5–W14) | **RELEASE BLOCKER:** `HEAD` requires **255** DSA rows (`121` non-checkpoint items + `126` checkpoint variant sub-IDs + `8` diagnostic items) — **173 net-new rows + in-place updates for changed W1–W4 keys + removal of 6 obsolete W1–W2 keys**. |
| **DSA `grader_cases` (Private Harness Vault)** | **39** live rows (old W1–W4; **0** W5–W14) | **RELEASE BLOCKER:** `HEAD` requires **131** DSA rows (`89` non-checkpoint code/build/measure/trace-fix items + `42` checkpoint coding sub-IDs) — **92 net-new rows + in-place API contract updates for 18+ W1–W4 items/sub-items**. |
| **DSA `project_definitions` & `project_step_variants`** | `12` DSA projects, `5,940` variants across CP2+DSA (`2,700` DSA = `12 × 5 × 45`) | **100% COMPATIBLE:** All `12` DSA project slugs, all `60` `step_id` values, and all `outputKeys` key names/types are **UNCHANGED**. Only starter code & wording descriptions were repaired. |
| **`activity_families` (DSA)** | `24` rows incl. `build_structure`, `trace`, `trace_structure`, `measure`, `measure_ops`, `code`, `quiz`, `checkpoint`, `diagnostic`, `project` | Already seeded in production DB. *(See `DSA_XP_MIGRATION_AUDIT.md` for the critical frontend `ALLOWED_FAMILIES` blocker in `pyquest/engine/pyquest-core.js`!)* |
| **`pyquest/.private/` on Local Disk** | **Absent** (gitignored, 0 tracked files) | Instructor must regenerate/apply out-of-repo `pyquest/.private/platform-migration.sql` before deploying `HEAD` to live students. |

---

## 2. Exact Change-Type Counts Across Every DSA Identifier Category

| Category | UNCHANGED | RENAMED | REPLACED | RETIRED | NEW | Total Rows |
|---|---:|---:|---:|---:|---:|---:|
| Top-Level Items (Non-Checkpoint CORE/PRACTICE/CHALLENGE) | 31 | 2 | 2 | 3 | 87 | **125** |
| Weekly Checkpoints (Parent IDs) | 4 | 0 | 0 | 0 | 10 | **14** |
| Checkpoint Variant Sub-IDs | 25 | 0 | 11 | 0 | 90 | **126** |
| Warm-Up Diagnostic (Container + 8 Questions) | 9 | 0 | 0 | 0 | 0 | **9** |
| Weeks (`worldId / topicId`) | 14 | 0 | 0 | 0 | 0 | **14** |
| Skills | 16 | 0 | 0 | 0 | 0 | **16** |
| Badges | 5 | 0 | 0 | 0 | 0 | **5** |
| Misconceptions | 10 | 0 | 0 | 0 | 0 | **10** |
| Coach Topics | 7 | 0 | 0 | 0 | 10 | **17** |
| Term Projects (Slugs) | 12 | 0 | 0 | 0 | 0 | **12** |
| Term Project Steps (`slug:step_id`) | 60 | 0 | 0 | 0 | 0 | **60** |
| Algorithm Arena Labs | 4 | 0 | 0 | 0 | 0 | **4** |
| **Subtotal: Activity / Checkpoint / Diagnostic IDs** | **69** | **2** | **13** | **3** | **187** | **274** |
| **GRAND TOTAL (All DSA Identifiers)** | **197** | **2** | **13** | **3** | **197** | **412** |


> **Note on `dsa-w02-classes-2` double-role accounting:** In `main`, `dsa-w01-build-fault-registry` (`FaultRegistry`, W1 CORE) and `dsa-w02-classes-2` (`TelemetryBuffer`, W2 CORE) were two separate items. In `HEAD`, `FaultRegistry` moved to W2 PRACTICE using the existing ID `dsa-w02-classes-2`, replacing `TelemetryBuffer` in-place. Both rows are shown explicitly in Section 3 so the **primary-key / unique-claim collision hazard** (if `>0` student rows exist) is 100% visible:
> - `dsa-w01-build-fault-registry -> dsa-w02-classes-2` (`RENAMED`, 1 of 2 renamed items)
> - `dsa-w02-classes-2 -> dsa-w02-classes-2` (`REPLACED`, old `TelemetryBuffer` replaced in-place by `FaultRegistry`)
>
> Excluding that overlap, the raw catalog counts reconcile exactly: `main` has **42** top-level items (`38` non-checkpoint + `4` checkpoints) and **36** checkpoint sub-IDs (**82** total graded vault IDs with 8 diagnostics); `HEAD` has **135** top-level items (`121` non-checkpoint + `14` checkpoints) and **126** checkpoint sub-IDs (**255** total graded vault IDs with 8 diagnostics).

---

## 3. Complete `OLD PRODUCTION ID -> NEW COURSE ID` Inventory Tables

### 3A. Top-Level DSA Items & Weekly Checkpoints (Weeks 1–14)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `dsa-w01-onboard` | `dsa-w01-onboard` | W1 | CORE `code`: Linear Scan Step Counter (was Count Scan Steps) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `teacher_answer_keys` & `grader_cases` in private vault (`count_scan_steps` -> `linear_scan_count` returning `(found, steps)`) |
| `dsa-w01-classes-1` | `dsa-w02-classes-1` | W1 -> W2 | CORE `build_structure`: Python Classes Primer 1 (`SensorReading`) | `RENAMED` | Yes (0 live rows; vault exists) | 0 rows: clean cutover + remove old vault key, insert `dsa-w02-classes-1`. If >0 rows: add alias in `canonicalize_activity_id` + migrate DB. |
| `dsa-w01-trace-lookup` | `dsa-w01-trace-scan` | W1 | CORE `trace_structure`: Tracing a Linear Scan on a List (replaced OOP `SensorReading` log trace) | `REPLACED` | Yes (0 live rows; vault exists) | 0 rows: remove old vault key, insert `dsa-w01-trace-scan`. If >0 rows: retire `dsa-w01-trace-lookup` historically (Option D); do NOT alias distinct non-OOP task unless waiving W1 trace. |
| `dsa-w01-measure-list-vs-set` | `dsa-w01-measure-list-vs-set` | W1 | CORE `measure_ops`: list vs set Repeated Lookup | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify/update `grader_cases` opBudget & starter comments in private vault |
| `dsa-w01-build-fault-registry` | `dsa-w02-classes-2` | W1 -> W2 | CORE -> PRACTICE `build_structure`: `FaultRegistry` relocated into `dsa-w02-classes-2` slot | `RENAMED` | Yes (0 live rows; vault exists; **collision risk if >0 rows**) | 0 rows: remove `dsa-w01-build-fault-registry` vault key, replace `dsa-w02-classes-2` vault with `FaultRegistry`. If >0 rows: collision-safe SQL migration (`ON CONFLICT DO NOTHING` against old `dsa-w02-classes-2`) + alias. |
| `dsa-w01-prac-growth-classes` | `dsa-w01-prac-growth-classes` | W1 | PRACTICE `concept`: Match Doubling Ratio to Big-O Class | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB change needed (`grade_quiz_answer` matches option text, not index) |
| `dsa-w01-prac-classes-self` | — | W1 | PRACTICE `predict`: Classes Primer Tracing `self` & `__repr__` (OOP removed from W1) | `RETIRED` | Yes (0 live rows; vault exists) | 0 rows: delete old vault key. If >0 rows: Option D — retire from UI while keeping historical `reward_claims`/`attempts` immutable. |
| `dsa-w01-prac-edge-registry` | — | W1 | PRACTICE `build_structure`: Edge Cases `UniqueBatchCounter` (OOP removed from W1) | `RETIRED` | Yes (0 live rows; vault exists) | 0 rows: delete old vault key + grader case. If >0 rows: Option D — retire from UI while preserving historical records. |
| — | `dsa-w01-prac-set-basics` | W1 | PRACTICE `code`: Python Set Basics: Apply Fault Events | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w01-prac-measurement-tools` | W1 | PRACTICE `concept`: Four Performance Tools: What Each One Proves | `NEW` | No | Seed new `teacher_answer_keys` row in `pyquest/.private/platform-migration.sql` |
| `dsa-w01-chal-beat-duplicates` | `dsa-w01-chal-beat-duplicates` | W1 | CHALLENGE `measure_ops`: Beat the Reference: O(n) Duplicate Sensor ID Detector | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (return order changed from sorted to order-of-first-repeat + falsy `0` test) |
| `dsa-w01-chal-measure-nested` | `dsa-w01-chal-measure-nested` | W1 | CHALLENGE `measure_ops`: Complexity Lab: Triangular Pair Loop Analysis | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; prompt polish only (verify `grader_cases` parity) |
| `dsa-w01-chk` | `dsa-w01-chk` | W1 | CHECKPOINT `checkpoint`: Week 1 Checkpoint (Measuring Cost, Growth & Python Sets) | `UNCHANGED` | Yes (0 live rows; parent container) | Keep parent ID; rebuild 6 replaced & 2 reworded W1 variant sub-IDs in private vault |
| `dsa-w02-classes-2` | `dsa-w02-classes-2` | W2 | CORE -> PRACTICE `build_structure`: Old `TelemetryBuffer (__len__ & __getitem__)` replaced in-place by `FaultRegistry (set + __len__)` | `REPLACED` | Yes (0 live rows; vault exists; **in-place semantic replacement**) | 0 rows: replace `dsa-w02-classes-2` vault `grader_cases` with `FaultRegistry`. If >0 rows: bump `reward_version=2` or preserve historical `TelemetryBuffer` completion (do NOT strip earned XP). |
| `dsa-w02-build-dynarray` | `dsa-w02-build-dynarray` | W2 | CORE `build_structure`: Build It: DynamicArray with Capacity Doubling | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`@property capacity` -> `capacity()`, `get/set` -> `__getitem__`) |
| `dsa-w02-trace-dynarray` | `dsa-w02-trace-dynarray` | W2 | CORE `trace_structure`: Watch It: DynamicArray Cells & Capacity Doubling | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; prompt polish only (identical option strings) |
| `dsa-w02-measure-append-vs-insert0` | `dsa-w02-measure-append-vs-insert0` | W2 | CORE `measure_ops`: Measure It: Amortized append() vs Expensive insert(0) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; title/prompt polish only (same `reverse_log` contract) |
| `dsa-w02-concept-amortized` | `dsa-w02-concept-amortized` | W2 | CORE -> PRACTICE `concept`: Why Capacity Doubling Gives O(1) Amortized Append | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; moved CORE -> PRACTICE (same option strings, no vault change needed) |
| `dsa-w02-prac-dynarray-pop` | `dsa-w02-prac-dynarray-pop` | W2 | PRACTICE `build_structure`: DynamicArray Edge Cases: pop() & Empty Bounds | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify `grader_cases` (`cap=2` -> `initial_capacity=2` + `capacity()` method) |
| `dsa-w02-prac-shift-count` | — | W2 | PRACTICE `predict`: Counting Element Shifts on insert(0) | `RETIRED` | Yes (0 live rows; vault exists) | 0 rows: delete old vault key. If >0 rows: Option D — retire from UI while keeping historical `reward_claims`/`attempts` immutable. |
| `dsa-w02-prac-trace-bounds` | `dsa-w02-prac-trace-bounds` | W2 | PRACTICE `trace_structure`: Watch & Fix: Broken DynamicArray Resize | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`a._capacity` -> `a.capacity()`, `initial_capacity=2`) |
| `dsa-w02-chal-beat-plus1` | `dsa-w02-chal-beat-plus1` | W2 | CHALLENGE `measure_ops`: Beat the Reference: Capacity Doubling vs +1 Growth | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`GrowableArray` -> `DynamicArray`) |
| `dsa-w02-chal-insert-at` | `dsa-w02-chal-insert-at` | W2 | CHALLENGE `build_structure`: DynamicArray.insert_at & Shift Counter | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`ShiftDynamicArray` -> `DynamicArray`, `capacity()`) |
| `dsa-w02-chk` | `dsa-w02-chk` | W2 | CHECKPOINT `checkpoint`: Week 2 Checkpoint (Python Classes & DynamicArray) | `UNCHANGED` | Yes (0 live rows; parent container) | Keep parent ID; rebuild 4 replaced & 1 updated W2 variant sub-IDs in private vault |
| `dsa-w03-build-linked-list` | `dsa-w03-build-linked-list` | W3 | CORE `build_structure`: Build It: Node & Singly LinkedList Core | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`next` -> `next_node`, added `contains()` & `pop_head()`) |
| `dsa-w03-trace-pointers` | `dsa-w03-trace-pointers` | W3 | CORE `trace_structure`: Watch & Fix: Broken Head Pointer Rewire | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify `grader_cases` (`next` -> `next_node` default parameter) |
| `dsa-w03-build-robot-trail` | `dsa-w03-build-robot-trail` | W3 | CORE `build_structure`: Build It: RobotTrail (Record, Undo & Delete Waypoints) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`prepend/contains/delete` -> `record/undo/delete_waypoint`) |
| `dsa-w03-predict-lost-pointer` | `dsa-w03-predict-lost-pointer` | W3 | CORE `predict`: Pointer Order Trap: Self-Cycle vs Clean Splice | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; zero changes required |
| `dsa-w03-prac-edge-delete` | `dsa-w03-prac-edge-delete` | W3 | PRACTICE `build_structure`: Edge Cases: LinkedList delete() & delete_all() | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`UndoList.pop_head` -> `LinkedList.delete` + `delete_all`) |
| `dsa-w03-prac-insert-after` | `dsa-w03-prac-insert-after` | W3 | PRACTICE `build_structure`: Edge Cases: LinkedList.insert_after(target, value) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`Chain` -> `LinkedList`, `new_value` -> `value`) |
| `dsa-w03-prac-trace-delete-head` | `dsa-w03-prac-trace-delete-head` | W3 | PRACTICE `trace_structure`: Watch It: Head vs Middle Deletion Trace | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; prompt/class label updated (`Trail` -> `LinkedList`; identical option strings) |
| `dsa-w03-chal-beat-prepend` | `dsa-w03-chal-beat-prepend` | W3 | CHALLENGE `measure_ops`: Beat the Reference: O(1) LinkedList.prepend vs list.insert(0) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; wording polish only |
| `dsa-w03-chal-reverse-inplace` | `dsa-w03-chal-reverse-inplace` | W3 | CHALLENGE `build_structure`: Reverse LinkedList In-Place (3 Pointers) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify `grader_cases` (`next` -> `next_node`) |
| `dsa-w03-chk` | `dsa-w03-chk` | W3 | CHECKPOINT `checkpoint`: Week 3 Checkpoint · Linked Lists & Pointer Tracing | `UNCHANGED` | Yes (0 live rows; parent container) | Keep parent ID; update 2 W3 variant sub-IDs (`UndoTrail`/`WaypointChain` -> `RobotTrail`) in private vault |
| `dsa-w04-build-stack-gcode` | `dsa-w04-build-stack-gcode` | W4 | CORE `build_structure`: Build It: Stack & CNC G-Code Bracket Validator | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`check_gcode_brackets` -> `validate_gcode_brackets`) |
| `dsa-w04-build-ringbuffer` | `dsa-w04-build-ringbuffer` | W4 | CORE `build_structure`: Build It: Fixed-Capacity RingBuffer (Sensor Stream) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (added `items_in_order()`) |
| `dsa-w04-trace-ringbuffer` | `dsa-w04-trace-ringbuffer` | W4 | CORE `trace_structure`: Watch It: RingBuffer Circular Wrap-Around | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; identical option strings |
| `dsa-w04-concept-pop0-trap` | `dsa-w04-concept-pop0-trap` | W4 | CORE `concept`: The list.pop(0) Queue Performance Trap | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; identical option strings |
| `dsa-w04-prac-gcode-edges` | `dsa-w04-prac-gcode-edges` | W4 | PRACTICE `predict`: G-Code Interleaved Bracket Counter Trap | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; title polish only (identical option strings) |
| `dsa-w04-prac-ring-edges` | `dsa-w04-prac-ring-edges` | W4 | PRACTICE `trace_structure`: Watch & Fix: RingBuffer Wrap-Around & Empty Guard | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; wording/param polish (`value` -> `x`) |
| `dsa-w04-prac-deque-queue` | `dsa-w04-prac-deque-queue` | W4 | PRACTICE `build_structure`: Build It: O(1) JobQueue with collections.deque | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical |
| `dsa-w04-chal-beat-pop0` | `dsa-w04-chal-beat-pop0` | W4 | CHALLENGE `measure_ops`: Beat the Reference: O(1) Queue Stream vs list.pop(0) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; wording polish only |
| `dsa-w04-chal-arm-undo-redo` | `dsa-w04-chal-arm-undo-redo` | W4 | CHALLENGE `build_structure`: Dual-Stack Robotic Arm Undo / Redo (DualStackUndo) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; update `grader_cases` in private vault (`ArmHistory` -> `DualStackUndo`, `move` -> `do`) |
| `dsa-w04-chk` | `dsa-w04-chk` | W4 | CHECKPOINT `checkpoint`: Week 4 Checkpoint · Stacks, Queues & Ring Buffers | `UNCHANGED` | Yes (0 live rows; parent container) | Keep parent ID; rebuild 1 replaced & 2 updated W4 variant sub-IDs in private vault |
| — | `dsa-w05-trace-callstack` | W5 | CORE `trace_structure`: Watch It: Tracing Recursive Call Frames on the Stack | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-code-bom-mass` | W5 | CORE `code`: Recursive Bill-of-Materials Mass Calculator | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-measure-fib-memo` | W5 | CORE `measure_ops`: Measure It: Naive Recursion vs First-Look Memoization | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-prac-factorial` | W5 | PRACTICE `code`: Safe Recursive factorial(n) with Input Guard | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-prac-trace-basecase` | W5 | PRACTICE `trace_structure`: Watch & Fix: Missing Base Case & Stack Overflow | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-prac-concept-memo-trap` | W5 | PRACTICE `concept`: Base Cases & Safe None Sentinel for Memo Caches | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-chal-beat-steps` | W5 | CHALLENGE `measure_ops`: Beat the Reference: Memoized Actuator Step Sequences | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-chal-bom-deepest` | W5 | CHALLENGE `code`: Maximum BOM Nesting Depth | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w05-chk` | W5 | CHECKPOINT `checkpoint`: Week 5 Checkpoint · Recursion, Call Stack & Memoization | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-code-binary-search` | W6 | CORE `code`: Build It: Iterative binary_search & lower_bound | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-trace-bsearch` | W6 | CORE `trace_structure`: Watch It: Halving the Search Window (O(log n)) | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-measure-linear-vs-binary` | W6 | CORE `measure_ops`: Measure It: Linear Scan vs Binary Search | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-prac-telemetry-index` | W6 | PRACTICE `build_structure`: Build It: SortedTelemetryIndex (Range Queries in O(log n + k)) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-prac-trace-inf-loop` | W6 | PRACTICE `trace_structure`: Watch & Fix: Binary Search Infinite Loop Bug | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-prac-sort-once-tradeoff` | W6 | PRACTICE `concept`: Sort Once, Search Many — Break-Even Trade-Off | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-chal-beat-window` | W6 | CHALLENGE `measure_ops`: Beat the Reference: Multi-Query Binary Lookup | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-chal-threshold-bound` | W6 | CHALLENGE `code`: First Overheat Threshold on Monotonic Calibration Curve | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w06-chk` | W6 | CHECKPOINT `checkpoint`: Week 6 Checkpoint · Linear vs Binary Search | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-code-insertion-sort` | W7 | CORE `code`: Build It: Insertion Sort (Pure Sorted Copy) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-code-merge-sort` | W7 | CORE `code`: Build It: Stable merge() & Divide-and-Conquer merge_sort() | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-measure-ins-vs-merge` | W7 | CORE `measure_ops`: Measure It: Insertion Sort (O(n^2)) vs Merge Sort (O(n log n)) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-prac-trace-insertion` | W7 | PRACTICE `trace_structure`: Watch It: Tracing Insertion Sort Passes | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-prac-stability` | W7 | PRACTICE `code`: Stable Merge on Priority Job Tuples | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-prac-concept-sort-choice` | W7 | PRACTICE `concept`: Insertion Sort vs Merge Sort & Python Timsort | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-chal-beat-reversed` | W7 | CHALLENGE `measure_ops`: Beat the Reference: Merge Sort on Reversed Calibration Batch | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-chal-hybrid-sort` | W7 | CHALLENGE `code`: Timsort Intuition: Hybrid Insertion + Merge Sort | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w07-chk` | W7 | CHECKPOINT `checkpoint`: Week 7 Checkpoint · Insertion Sort & Merge Sort | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-code-stable-hash` | W8 | CORE `code`: Inside dict & set: Deterministic stable_hash(key, capacity) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-build-chaining` | W8 | CORE `build_structure`: Build It: ChainingHashTable (put, get, delete, __contains__) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-trace-tombstone` | W8 | CORE `trace_structure`: Watch It: Linear Probing Collisions & Tombstones | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-measure-list-vs-hash` | W8 | CORE `measure_ops`: Measure It: Linear List Scan vs Hash-Table Lookup | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-prac-linear-probing` | W8 | PRACTICE `build_structure`: Build It: LinearProbingHashTable with Tombstones | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-prac-trace-fix-tombstone` | W8 | PRACTICE `trace_structure`: Watch & Fix: Broken Linear Probing Delete | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-prac-concept-loadfactor` | W8 | PRACTICE `concept`: Load Factor, Effective Occupancy & Worst-Case Collisions | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-chal-beat-collision` | W8 | CHALLENGE `measure_ops`: Beat the Reference: Fixing a Collision Storm in PartCatalog | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-chal-chaining-rehash` | W8 | CHALLENGE `build_structure`: Automatic Doubling Rehash on ChainingHashTable | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w08-chk` | W8 | CHECKPOINT `checkpoint`: Week 8 Checkpoint · Hash Tables, Collisions & Tombstones | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-predict-heap-indices` | W9 | CORE `predict`: Warm-Up: Binary Heap Array-Index Formulas | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-build-minheap` | W9 | CORE `build_structure`: Build It: Array-Backed MinHeap (push, pop, peek) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-trace-heap` | W9 | CORE `trace_structure`: Watch It: Tracing Sift-Up & Sift-Down in MinHeap | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-measure-list-vs-heap` | W9 | CORE `measure_ops`: Measure It: Unsorted List Scan vs Min-Heap Priority Extraction | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-prac-welding-scheduler` | W9 | PRACTICE `build_structure`: Build It: WeldingTaskScheduler with FIFO Tie-Breaking | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-prac-trace-siftdown` | W9 | PRACTICE `trace_structure`: Watch & Fix: Broken MinHeap _sift_down() | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-prac-concept-heap-ops` | W9 | PRACTICE `concept`: What a Binary Heap Guarantees (and Does Not Guarantee) | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-chal-beat-topk` | W9 | CHALLENGE `measure_ops`: Beat the Reference: Priority Dispatch Stream vs Repeated Sort | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-chal-build-heap` | W9 | CHALLENGE `code`: Bottom-Up O(n) heapify_list(items) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w09-chk` | W9 | CHECKPOINT `checkpoint`: Week 9 Checkpoint · Binary Heaps & Priority Queues | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-build-treenode` | W10 | CORE `build_structure`: Build It: TreeNode, count_nodes & tree_height | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-code-dfs-traversals` | W10 | CORE `code`: DFS Traversals: preorder, inorder & postorder | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-code-level-order` | W10 | CORE `code`: BFS Level-Order Traversal with deque | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-trace-traversals` | W10 | CORE `trace_structure`: Watch It: Tracing Tree Structure & Post-Order Shutdown | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-prac-edge-height` | W10 | PRACTICE `code`: Tree Edge Cases: Empty Root, Single Leaf & Leaf Count | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-prac-traversal-uses` | W10 | PRACTICE `concept`: Match Traversal Order to Engineering Task | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-prac-eval-expr` | W10 | PRACTICE `code`: Expression Tree Evaluator: eval_expr(root) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-chal-measure-diameter` | W10 | CHALLENGE `measure_ops`: Beat the Reference: O(n) Single-Pass Tree Diameter | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-chal-level-groups` | W10 | CHALLENGE `code`: Group Subsystem Tree by Depth Layer | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w10-chk` | W10 | CHECKPOINT `checkpoint`: Week 10 Checkpoint · Trees & Traversals | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-build-bst-core` | W11 | CORE `build_structure`: Build It: BSTNode & BST (insert, contains, min_value, inorder) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-build-bst-delete` | W11 | CORE `build_structure`: Build It: BST 3-Case delete(value) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-trace-bst-skew` | W11 | CORE `trace_structure`: Watch It: Balanced vs Degenerate BST Shape | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-measure-bst-order` | W11 | CORE `measure_ops`: Measure It: Balanced vs Sorted-Input BST Build & Lookup | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-prac-valid-bst` | W11 | PRACTICE `code`: Validate BST Invariant: Global Bounds Trap | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-prac-delete-root` | W11 | PRACTICE `trace_structure`: Watch & Fix: Broken 2-Child BST Root Deletion | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-prac-bst-height-cost` | W11 | PRACTICE `concept`: Why BST Bounds Always Say O(h) | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-chal-measure-lookup` | W11 | CHALLENGE `measure_ops`: Complexity Lab: Single BST Lookup (Balanced O(log n) vs Skewed O(n)) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-chal-range-query` | W11 | CHALLENGE `code`: Pruned BST Calibration Range Query | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w11-chk` | W11 | CHECKPOINT `checkpoint`: Week 11 Checkpoint · Binary Search Trees | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-build-graph-bfs` | W12 | CORE `build_structure`: Build It: Adjacency-List Graph & BFS | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-build-dfs-components` | W12 | CORE `build_structure`: Build It: DFS & Connected Components on Sensor Networks | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-trace-bfs-late-visited` | W12 | CORE `trace_structure`: Watch & Fix: Late Visited Marking (Duplicate Queue Flooding) | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-measure-adj-list-vs-matrix` | W12 | CORE `measure_ops`: Measure It: Sparse Graph BFS — Adjacency List O(V+E) vs Matrix O(V^2) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-prac-cycles-isolated` | W12 | PRACTICE `code`: Connectivity Check: Cycles & Isolated Sensor Nodes | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-prac-list-vs-matrix-concept` | W12 | PRACTICE `concept`: Choose Representation: Adjacency List vs Matrix | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-prac-bfs-vs-dfs-order` | W12 | PRACTICE `predict`: Predict BFS Wave Order vs DFS Deep Order | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-chal-beat-visited-list` | W12 | CHALLENGE `measure_ops`: Beat the Reference: O(V + E) Reachability (Set + Deque vs List + pop(0)) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-chal-shortest-hops` | W12 | CHALLENGE `code`: Unweighted Relay Hop-Distance Map | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w12-chk` | W12 | CHECKPOINT `checkpoint`: Week 12 Checkpoint · Graphs, BFS & DFS | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-build-robot-grid` | W13 | CORE `build_structure`: Build It: RobotGrid Bounds & 4-Neighbor List | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-build-shortest-path` | W13 | CORE `build_structure`: Build It: Unweighted Grid BFS shortest_path & Reconstruction | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-trace-grid-wave` | W13 | CORE `trace_structure`: Watch It: BFS Wave Expansion & Unweighted Shortest-Path Guarantee | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-prac-edge-cases` | W13 | PRACTICE `code`: Grid Edge Cases: Start == Goal, Blocked Goal & Walled-Off Room | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-prac-unweighted-boundary` | W13 | PRACTICE `concept`: Unweighted BFS vs Weighted Terrain (DSA -> AA Boundary) | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-prac-parent-reconstruct` | W13 | PRACTICE `code`: Reconstruct Robot Path from Parent Dictionary | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-chal-beat-grid-bfs` | W13 | CHALLENGE `measure_ops`: Beat the Reference: O(R * C) Grid BFS (deque + dict vs list.pop(0) + list) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-chal-multi-dock` | W13 | CHALLENGE `build_structure`: Multi-Source BFS: Distance to Nearest Charging Dock | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w13-chk` | W13 | CHECKPOINT `checkpoint`: Week 13 Checkpoint · Robot Grid BFS | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-concept-ds-selection` | W14 | CORE `concept`: Engineering Design: Choosing Data Structures for Mixed Workloads | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-build-log-indexer` | W14 | CORE `build_structure`: Build It: FastLogIndexer (Dict + bisect + heapq) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-measure-indexer-vs-scan` | W14 | CORE `measure_ops`: Measure It: Indexed Sensor Lookups vs Linear Log Scans | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-prac-indexer-edges` | W14 | PRACTICE `code`: FastLogIndexer Edge Cases: Empty Log, Unknown Sensor & Large k | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-prac-honest-benchmark` | W14 | PRACTICE `concept`: Capstone Defense: Honest Complexity & Measurement Claims | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-prac-structure-match` | W14 | PRACTICE `concept`: Capstone Trade-Offs: Matching Mechatronics Scenarios to ADTs | `NEW` | No | Seed new `teacher_answer_keys` (+ `grader_cases` if code-fix trace) row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-chal-beat-log-workload` | W14 | CHALLENGE `measure_ops`: Beat the Reference: Indexed Multi-Query Log Workload | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-chal-sliding-window-max` | W14 | CHALLENGE `code`: Vibration Spike Detector: O(n) Monotonic Deque Window Max | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in `pyquest/.private/platform-migration.sql` |
| — | `dsa-w14-chk` | W14 | CHECKPOINT `checkpoint`: Week 14 Checkpoint · Capstone Systems & Trade-Offs | `NEW` | No | Parent checkpoint ID; seed 9 variant sub-IDs in `pyquest/.private/platform-migration.sql` |


### 3B. Checkpoint Variant Sub-IDs (All 14 Weeks × 3 Variants × 3 Sub-Items = 126 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `dsa-w01-chk-v0-q1` | `dsa-w01-chk-v0-q1` | W1 | CHK-SUB `concept`: Growth Class from Operation Table | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify `teacher_answer_keys` (options narrowed 5 -> 4; same correct text) |
| `dsa-w01-chk-v0-q2` | `dsa-w01-chk-v0-q2` | W1 | CHK-SUB `concept`: Safe Empty Set & Discard | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `predict` (Classes Primer Trace) with `concept` (Safe Empty Set & Discard)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w01-chk-v0-c1` | `dsa-w01-chk-v0-c1` | W1 | CHK-SUB `code`: Filter Allowed Sensor IDs with a Set | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`AllowedIdSet` class) with `code` (`filter_allowed_ids` pure function)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w01-chk-v1-q1` | `dsa-w01-chk-v1-q1` | W1 | CHK-SUB `concept`: Two-Input Lookup Cost: List vs Set | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `concept` (Halving Search Growth Class) with `concept` (Two-Input Lookup Cost: List vs Set)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w01-chk-v1-q2` | `dsa-w01-chk-v1-q2` | W1 | CHK-SUB `concept`: Linear Scan Best vs Worst Case | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `concept` (Avoid Quadratic Membership) with `concept` (Linear Scan Best vs Worst Case)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w01-chk-v1-c1` | `dsa-w01-chk-v1-c1` | W1 | CHK-SUB `code`: Count Active Unique Alerts with a Set | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`AlertTracker` class) with `code` (`count_unique_alerts` pure function)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w01-chk-v2-q1` | `dsa-w01-chk-v2-q1` | W1 | CHK-SUB `concept`: Single-Pass Set Lookup Growth | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `teacher_answer_keys`** (`'O(n)'` -> `'O(n) expected'`) |
| `dsa-w01-chk-v2-q2` | `dsa-w01-chk-v2-q2` | W1 | CHK-SUB `concept`: Accurate Measurement Tools | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `teacher_answer_keys`** (honest measurement option text changed) |
| `dsa-w01-chk-v2-c1` | `dsa-w01-chk-v2-c1` | W1 | CHK-SUB `code`: First Reading Over Threshold | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`ThresholdMonitor` class) with `code` (`first_over_threshold` pure function)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w02-chk-v0-q1` | `dsa-w02-chk-v0-q1` | W2 | CHK-SUB `concept`: Cost of list.insert(0, x) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w02-chk-v0-q2` | `dsa-w02-chk-v0-q2` | W2 | CHK-SUB `predict`: Doubling Capacity Prediction | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w02-chk-v0-c1` | `dsa-w02-chk-v0-c1` | W2 | CHK-SUB `build_structure`: Build DynamicArray Core | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `grader_cases`** (`get(i)` -> `__getitem__(index)`, `initial_capacity=2`) |
| `dsa-w02-chk-v1-q1` | `dsa-w02-chk-v1-q1` | W2 | CHK-SUB `concept`: Doubling Copy Total Across n Appends | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `concept` (Total Cost of +1 Resizing) with `concept` (Doubling Copy Total Across n Appends)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w02-chk-v1-q2` | `dsa-w02-chk-v1-q2` | W2 | CHK-SUB `concept`: Purpose of self in Instance Methods | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `concept` (Amortized Append with Doubling) with `concept` (Purpose of `self` in Instance Methods)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w02-chk-v1-c1` | `dsa-w02-chk-v1-c1` | W2 | CHK-SUB `build_structure`: Build SensorReading Class | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`ResizableLog`) with `build_structure` (`SensorReading` class)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w02-chk-v2-q1` | `dsa-w02-chk-v2-q1` | W2 | CHK-SUB `concept`: Indexed Array Read Complexity | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w02-chk-v2-q2` | `dsa-w02-chk-v2-q2` | W2 | CHK-SUB `predict`: Dunder __len__ & __getitem__ Trace | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w02-chk-v2-c1` | `dsa-w02-chk-v2-c1` | W2 | CHK-SUB `build_structure`: Build DynamicArray with Resizes & to_list | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`GrowableArray`) with `build_structure` (`DynamicArray` with Resizes & `to_list`)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| `dsa-w03-chk-v0-q1` | `dsa-w03-chk-v0-q1` | W3 | CHK-SUB `concept`: LinkedList Prepend Complexity | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v0-q2` | `dsa-w03-chk-v0-q2` | W3 | CHK-SUB `concept`: Safe Pointer Splice Order | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v0-c1` | `dsa-w03-chk-v0-c1` | W3 | CHK-SUB `build_structure`: Build LinkedList (Prepend & Contains) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; verify `grader_cases` (`next` -> `next_node`) |
| `dsa-w03-chk-v1-q1` | `dsa-w03-chk-v1-q1` | W3 | CHK-SUB `concept`: Indexed Access in a Linked List | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v1-q2` | `dsa-w03-chk-v1-q2` | W3 | CHK-SUB `predict`: Head Pointer Advance Trace | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v1-c1` | `dsa-w03-chk-v1-c1` | W3 | CHK-SUB `build_structure`: Build RobotTrail Record & Undo | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `grader_cases`** (`UndoTrail.push_step/undo_step` -> `RobotTrail.record/undo`) |
| `dsa-w03-chk-v2-q1` | `dsa-w03-chk-v2-q1` | W3 | CHK-SUB `concept`: Search Cost in a Singly Linked List | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v2-q2` | `dsa-w03-chk-v2-q2` | W3 | CHK-SUB `concept`: Array vs Linked List Trade-Off | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w03-chk-v2-c1` | `dsa-w03-chk-v2-c1` | W3 | CHK-SUB `build_structure`: Build RobotTrail with Delete Waypoint | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `grader_cases`** (`WaypointChain.prepend/delete` -> `RobotTrail.record/delete_waypoint`) |
| `dsa-w04-chk-v0-q1` | `dsa-w04-chk-v0-q1` | W4 | CHK-SUB `concept`: deque.popleft() Complexity | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v0-q2` | `dsa-w04-chk-v0-q2` | W4 | CHK-SUB `predict`: LIFO Stack vs FIFO Queue Order | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v0-c1` | `dsa-w04-chk-v0-c1` | W4 | CHK-SUB `build_structure`: Build Stack & G-Code Validator | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `grader_cases`** (`is_balanced_gcode` -> `validate_gcode_brackets`) |
| `dsa-w04-chk-v1-q1` | `dsa-w04-chk-v1-q1` | W4 | CHK-SUB `concept`: Draining a List with pop(0) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v1-q2` | `dsa-w04-chk-v1-q2` | W4 | CHK-SUB `predict`: RingBuffer Modulo Wrap Index | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v1-c1` | `dsa-w04-chk-v1-c1` | W4 | CHK-SUB `build_structure`: Build Fixed-Capacity RingBuffer | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; **UPDATE `grader_cases`** (added `items_in_order()`) |
| `dsa-w04-chk-v2-q1` | `dsa-w04-chk-v2-q1` | W4 | CHK-SUB `concept`: RingBuffer Operation Complexity | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v2-q2` | `dsa-w04-chk-v2-q2` | W4 | CHK-SUB `concept`: Why Bracket Counters Fail | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; no DB or vault change required |
| `dsa-w04-chk-v2-c1` | `dsa-w04-chk-v2-c1` | W4 | CHK-SUB `build_structure`: Build FIFO JobQueue with deque | `REPLACED` | Yes (0 live rows; vault exists) | **REBUILD private vault row** (Replaced `build_structure` (`DualStackUndo`) with `build_structure` (`FIFO JobQueue` with `deque`)). If >0 rows: historical `checkpoint_attempts.item_results` snapshot stays intact. |
| — | `dsa-w05-chk-v0-q1` | W5 | CHK-SUB `predict`: Peak Call-Stack Depth for factorial(5) | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v0-q2` | W5 | CHK-SUB `concept`: Naive vs Memoized Fibonacci Growth | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v0-c1` | W5 | CHK-SUB `code`: Recursive BOM Total Mass | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w05-chk-v1-q1` | W5 | CHK-SUB `concept`: Two Rules for Terminating Recursion | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v1-q2` | W5 | CHK-SUB `concept`: Call Stack Discipline | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v1-c1` | W5 | CHK-SUB `code`: Memoized fib_memo(n, memo=None) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w05-chk-v2-q1` | W5 | CHK-SUB `predict`: Trace Recursive Return Value | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v2-q2` | W5 | CHK-SUB `concept`: Space Complexity of Linear Recursion | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w05-chk-v2-c1` | W5 | CHK-SUB `code`: Count Total Parts in Nested BOM | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w06-chk-v0-q1` | W6 | CHK-SUB `concept`: Binary Search Growth Class | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v0-q2` | W6 | CHK-SUB `concept`: Binary Search Precondition | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v0-c1` | W6 | CHK-SUB `code`: Iterative binary_search | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w06-chk-v1-q1` | W6 | CHK-SUB `predict`: Binary Search Steps on n = 1,024 | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v1-q2` | W6 | CHK-SUB `concept`: Linear vs Binary Search on One Unsorted Query | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v1-c1` | W6 | CHK-SUB `code`: Iterative lower_bound | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w06-chk-v2-q1` | W6 | CHK-SUB `concept`: Why lo = mid + 1 and hi = mid - 1 | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v2-q2` | W6 | CHK-SUB `concept`: Linear vs Binary Search Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w06-chk-v2-c1` | W6 | CHK-SUB `code`: Implement linear_search & binary_search | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w07-chk-v0-q1` | W7 | CHK-SUB `concept`: Merge Sort Worst-Case Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v0-q2` | W7 | CHK-SUB `concept`: Preserving Stability in merge() | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v0-c1` | W7 | CHK-SUB `code`: Implement Stable merge(left, right) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w07-chk-v1-q1` | W7 | CHK-SUB `concept`: Insertion Sort Worst-Case Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v1-q2` | W7 | CHK-SUB `concept`: Insertion Sort Best-Case Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v1-c1` | W7 | CHK-SUB `code`: Implement insertion_sort(items) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w07-chk-v2-q1` | W7 | CHK-SUB `concept`: Merge Sort Auxiliary Space | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v2-q2` | W7 | CHK-SUB `concept`: Recognizing O(n log n) Scaling | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w07-chk-v2-c1` | W7 | CHK-SUB `code`: Implement merge_sort(items) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w08-chk-v0-q1` | W8 | CHK-SUB `concept`: Hash Table Expected vs Worst-Case Lookup | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v0-q2` | W8 | CHK-SUB `concept`: Tombstone Requirement in Linear Probing | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v0-c1` | W8 | CHK-SUB `build_structure`: Build ChainingHashTable (put, get, __contains__) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w08-chk-v1-q1` | W8 | CHK-SUB `predict`: Computing Load Factor | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v1-q2` | W8 | CHK-SUB `concept`: Degradation Under All Collisions | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v1-c1` | W8 | CHK-SUB `code`: Implement stable_hash(key, capacity) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w08-chk-v2-q1` | W8 | CHK-SUB `concept`: Updating an Existing Key in a Hash Table | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v2-q2` | W8 | CHK-SUB `concept`: Batch Lookups: List vs Hash Table | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w08-chk-v2-c1` | W8 | CHK-SUB `build_structure`: Build ChainingHashTable (put, delete, load_factor) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w09-chk-v0-q1` | W9 | CHK-SUB `concept`: MinHeap push() & pop() Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v0-q2` | W9 | CHK-SUB `predict`: 0-Indexed Heap Children Indices | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v0-c1` | W9 | CHK-SUB `build_structure`: Build MinHeap (push, peek, __len__) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w09-chk-v1-q1` | W9 | CHK-SUB `concept`: MinHeap peek() Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v1-q2` | W9 | CHK-SUB `predict`: 0-Indexed Heap Parent Formula | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v1-c1` | W9 | CHK-SUB `build_structure`: Build MinHeap (push & pop) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w09-chk-v2-q1` | W9 | CHK-SUB `concept`: Draining All n Jobs: Unsorted List vs Min-Heap | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v2-q2` | W9 | CHK-SUB `concept`: Min-Heap Invariant Rule | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w09-chk-v2-c1` | W9 | CHK-SUB `code`: Drain Priorities with heapq | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w10-chk-v0-q1` | W10 | CHK-SUB `concept`: Full Tree Traversal Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v0-q2` | W10 | CHK-SUB `predict`: Canonical Tree Height Convention | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v0-c1` | W10 | CHK-SUB `code`: Implement count_nodes & tree_height | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w10-chk-v1-q1` | W10 | CHK-SUB `concept`: Level-Order Queue Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v1-q2` | W10 | CHK-SUB `predict`: Predict In-Order Output | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v1-c1` | W10 | CHK-SUB `code`: Implement postorder(root) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w10-chk-v2-q1` | W10 | CHK-SUB `concept`: DFS Call-Stack Space vs BFS Queue Space | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v2-q2` | W10 | CHK-SUB `predict`: Predict Expression Tree Result | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w10-chk-v2-c1` | W10 | CHK-SUB `code`: Implement level_order(root) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w11-chk-v0-q1` | W11 | CHK-SUB `concept`: BST Search Complexity by Shape | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v0-q2` | W11 | CHK-SUB `predict`: In-Order Output & Height | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v0-c1` | W11 | CHK-SUB `build_structure`: Build BST Core Operations | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w11-chk-v1-q1` | W11 | CHK-SUB `concept`: Cost of Inserting Sorted Keys into Unbalanced BST | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v1-q2` | W11 | CHK-SUB `concept`: 2-Child BST Deletion Replacement | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v1-c1` | W11 | CHK-SUB `code`: Implement is_valid_bst(root) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w11-chk-v2-q1` | W11 | CHK-SUB `concept`: Balanced BST Heights | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v2-q2` | W11 | CHK-SUB `concept`: Midpoint Split for Sorted Input | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w11-chk-v2-c1` | W11 | CHK-SUB `code`: Implement bst_from_sorted(sorted_vals) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w12-chk-v0-q1` | W12 | CHK-SUB `concept`: Adjacency-List BFS Time Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v0-q2` | W12 | CHK-SUB `concept`: Why Mark Visited on Enqueue | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v0-c1` | W12 | CHK-SUB `build_structure`: Implement Graph.bfs(start) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w12-chk-v1-q1` | W12 | CHK-SUB `concept`: Adjacency Matrix vs List Memory | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v1-q2` | W12 | CHK-SUB `predict`: Count Connected Components | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v1-c1` | W12 | CHK-SUB `build_structure`: Implement Graph.connected_components() | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w12-chk-v2-q1` | W12 | CHK-SUB `concept`: Visited Set vs Visited List in Graph Search | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v2-q2` | W12 | CHK-SUB `concept`: BFS Frontier vs DFS Frontier | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w12-chk-v2-c1` | W12 | CHK-SUB `code`: Implement has_path(graph, start, goal) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w13-chk-v0-q1` | W13 | CHK-SUB `concept`: 4-Neighbor Grid BFS Time Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v0-q2` | W13 | CHK-SUB `concept`: DSA Unweighted Grid BFS vs Year 3 AA | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v0-c1` | W13 | CHK-SUB `code`: Implement free_neighbors(grid, r, c) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w13-chk-v1-q1` | W13 | CHK-SUB `concept`: List Visited Penalty on Grids | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v1-q2` | W13 | CHK-SUB `predict`: Minimum Moves on 3x3 Obstacle Grid | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v1-c1` | W13 | CHK-SUB `code`: Implement shortest_grid_path(grid, start, goal) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w13-chk-v2-q1` | W13 | CHK-SUB `concept`: Multi-Source Dock BFS Complexity | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v2-q2` | W13 | CHK-SUB `concept`: Grid BFS Edge-Case Return Values | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w13-chk-v2-c1` | W13 | CHK-SUB `code`: Implement reconstruct_path(parent, start, goal) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w14-chk-v0-q1` | W14 | CHK-SUB `concept`: FastLogIndexer Query Complexities | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v0-q2` | W14 | CHK-SUB `concept`: Honest Upfront Indexing Cost | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v0-c1` | W14 | CHK-SUB `code`: Implement index_by_sensor(records) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w14-chk-v1-q1` | W14 | CHK-SUB `concept`: Selecting ADTs for Mechatronics Workloads | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v1-q2` | W14 | CHK-SUB `concept`: Output-Sensitive Range Query Bound | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v1-c1` | W14 | CHK-SUB `code`: Implement records_in_time_range(sorted_records, t_lo, t_hi) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |
| — | `dsa-w14-chk-v2-q1` | W14 | CHK-SUB `concept`: Size-k Heap vs Full Sort for Top-k | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v2-q2` | W14 | CHK-SUB `concept`: Four Measurement Tools in a Capstone Report | `NEW` | No | Seed new `teacher_answer_keys` row in private vault |
| — | `dsa-w14-chk-v2-c1` | W14 | CHK-SUB `code`: Implement top_k_hottest(records, k) | `NEW` | No | Seed new `teacher_answer_keys` + `grader_cases` row in private vault |


### 3C. Warm-Up Diagnostic (Container + 8 Questions = 9 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `dsa-diag-warmup` | `dsa-diag-warmup` | W0 (Diag) | DIAGNOSTIC container: CP1 + CP2 Warm-Up Check (`counts_toward_grade = false`) | `UNCHANGED` | Yes (0 live rows; `diagnostic_results`) | Keep ID; zero changes required |
| `dsa-diag-01` | `dsa-diag-01` | W0 (Diag) | DIAG `predict`: Encoder Step Snapshot (skills: cp1:variables) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-02` | `dsa-diag-02` | W0 (Diag) | DIAG `predict`: Servo Current Interlock (skills: cp1:conditionals) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-03` | `dsa-diag-03` | W0 (Diag) | DIAG `predict`: Telemetry Noise Filter Loop (skills: cp1:loops) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-04` | `dsa-diag-04` | W0 (Diag) | DIAG `predict`: List Alias vs Slice Copy (skills: cp1:lists) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-05` | `dsa-diag-05` | W0 (Diag) | DIAG `predict`: Safe Fault Dictionary Read (skills: cp1:dicts) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-06` | `dsa-diag-06` | W0 (Diag) | DIAG `predict`: Safe None Sentinel Default (skills: cp2:adv_funcs) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-07` | `dsa-diag-07` | W0 (Diag) | DIAG `concept`: Modular Helper Decomposition (skills: cp2:decomposition) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |
| `dsa-diag-08` | `dsa-diag-08` | W0 (Diag) | DIAG `predict`: Dictionary Pipeline Counter (skills: cp2:dict_pipeline) | `UNCHANGED` | Yes (0 live rows; vault exists) | Keep ID; byte-identical in `main` and `HEAD` |


### 3D. Weeks (`worldId / topicId` = 14 Weeks)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `w1 / dsa_w01_measure` | `w1 / dsa_w01_measure` | W1 | WEEK: Measuring Cost: Linear Scan, Growth & Python Sets (status: `ready` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; display metadata/skills updated |
| `w2 / dsa_w02_arrays` | `w2 / dsa_w02_arrays` | W2 | WEEK: Arrays & Built-In Costs: DynamicArray, append vs insert(0) (status: `ready` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; display metadata/skills updated |
| `w3 / dsa_w03_linked` | `w3 / dsa_w03_linked` | W3 | WEEK: Linked Lists: Node Class, Insert/Delete & Robot Undo Trail (status: `ready` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; display metadata/skills updated |
| `w4 / dsa_w04_stacks_queues` | `w4 / dsa_w04_stacks_queues` | W4 | WEEK: Stacks, Queues & Deques: RingBuffer & G-Code Checker (status: `ready` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; display metadata/skills updated |
| `w5 / dsa_w05_recursion` | `w5 / dsa_w05_recursion` | W5 | WEEK: Recursion: Call Stack in Trace It & Memoization (First Look) (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w6 / dsa_w06_search` | `w6 / dsa_w06_search` | W6 | WEEK: Searching: Linear vs Binary (Sort Once, Search Many) (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w7 / dsa_w07_sort` | `w7 / dsa_w07_sort` | W7 | WEEK: Sorting: Insertion & Merge Sort Operation Counts (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w8 / dsa_w08_hashing` | `w8 / dsa_w08_hashing` | W8 | WEEK: Hash Tables: Chaining & Linear Probing (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w9 / dsa_w09_heaps` | `w9 / dsa_w09_heaps` | W9 | WEEK: Heaps & Priority Queues: Binary Heap & Welding Scheduler (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w10 / dsa_w10_trees` | `w10 / dsa_w10_trees` | W10 | WEEK: Trees & Traversals (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w11 / dsa_w11_bst` | `w11 / dsa_w11_bst` | W11 | WEEK: Binary Search Trees: Balanced vs Degenerate (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w12 / dsa_w12_graphs` | `w12 / dsa_w12_graphs` | W12 | WEEK: Graphs: Adjacency List vs Matrix, BFS & DFS (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w13 / dsa_w13_grid_bfs` | `w13 / dsa_w13_grid_bfs` | W13 | WEEK: Grid Paths for a Robot: BFS Shortest Path (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |
| `w14 / dsa_w14_capstone` | `w14 / dsa_w14_capstone` | W14 | WEEK: Capstone: Fast Log Indexer & 12-Project Integration (status: `coming_soon` -> `ready`) | `UNCHANGED` | Yes (0 live rows; `mastery.topic`, `reward_claims.topic`, `checkpoints.week`) | Keep IDs; week status activated `coming_soon` -> `ready` |


### 3E. Skills (16 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `big_o` | `big_o` | W1 | SKILL: Big-O Growth (Measurement) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `benchmark` | `benchmark` | W1 | SKILL: Benchmarking (Measurement) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `classes_primer` | `classes_primer` | W1 -> W2 | SKILL: Python Classes (Foundations) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; week metadata aligned W1 -> W2 across `manifest.js` & `review-bridge.js` |
| `dynamic_array` | `dynamic_array` | W2 | SKILL: Growable Arrays (Linear) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `linked_list` | `linked_list` | W3 | SKILL: Linked Lists (Linear) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `stack_queue` | `stack_queue` | W4 | SKILL: Stacks & Queues (Linear) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `ring_buffer` | `ring_buffer` | W4 | SKILL: Ring Buffers (Linear) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `recursion` | `recursion` | W5 | SKILL: Recursion (Algorithms) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `binary_search` | `binary_search` | W6 | SKILL: Binary Search (Algorithms) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `sorting` | `sorting` | W7 | SKILL: Sorting (Algorithms) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `hashing` | `hashing` | W8 | SKILL: Hash Tables (Lookup) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `heap_pq` | `heap_pq` | W9 | SKILL: Heaps & PQ (Hierarchical) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `trees` | `trees` | W10 | SKILL: Trees & Traversals (Hierarchical) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `bst` | `bst` | W11 | SKILL: Binary Search Trees (Hierarchical) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `graphs` | `graphs` | W12 | SKILL: Graphs (BFS/DFS) (Graphs) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |
| `grid_bfs` | `grid_bfs` | W13 | SKILL: Grid BFS (Graphs) | `UNCHANGED` | Yes (0 live rows; `player_progress.state.skills`, `diagnostic_results`) | Keep ID; zero changes required |


### 3F. Badges (5 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `first-mission` | `first-mission` | W1–W14 | BADGE: First Benchmark — Complete your first DSA mission. | `UNCHANGED` | Yes (0 live rows; `player_progress.state.badges`) | Keep ID; predicate unchanged (`Object.keys(s.done).length >= 1`) |
| `classes-ready` | `classes-ready` | W2 | BADGE: Class Builder — Complete the Week 2 Python Classes Primer missions. | `UNCHANGED` | Yes (0 live rows; `player_progress.state.badges`) | Keep ID; predicate updated `dsa-w01-classes-1` -> `dsa-w02-classes-1` (requires Option B alias or Option C migration if >0 rows!) |
| `pointer-tracer` | `pointer-tracer` | W3 | BADGE: Pointer Tracer — Complete Week 3 linked list pointer drills. | `UNCHANGED` | Yes (0 live rows; `player_progress.state.badges`) | Keep ID; predicate unchanged (`dsa-w03-trace-pointers`) |
| `ring-engineer` | `ring-engineer` | W4 | BADGE: Ring Engineer — Build the fixed-capacity RingBuffer in Week 4. | `UNCHANGED` | Yes (0 live rows; `player_progress.state.badges`) | Keep ID; predicate unchanged (`dsa-w04-build-ringbuffer`) |
| `grid-navigator` | `grid-navigator` | W13 | BADGE: Grid Navigator — Find shortest paths in Week 13 Grid BFS. | `UNCHANGED` | Yes (0 live rows; `player_progress.state.badges`) | Keep ID; badge existed in `main` UI list without predicate — predicate now wired (`dsa-w13-build-shortest-path`) |


### 3G. Misconceptions (10 IDs) & Coach Topics (17 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `list_pop0` | `list_pop0` | W1–W14 | MISCONCEPTION key `list_pop0` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `amortized_double` | `amortized_double` | W1–W14 | MISCONCEPTION key `amortized_double` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `self_missing` | `self_missing` | W1–W14 | MISCONCEPTION key `self_missing` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `lost_pointer` | `lost_pointer` | W1–W14 | MISCONCEPTION key `lost_pointer` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `missing_base_case` | `missing_base_case` | W1–W14 | MISCONCEPTION key `missing_base_case` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `unsorted_bsearch` | `unsorted_bsearch` | W1–W14 | MISCONCEPTION key `unsorted_bsearch` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `tombstone_delete` | `tombstone_delete` | W1–W14 | MISCONCEPTION key `tombstone_delete` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `skewed_bst` | `skewed_bst` | W1–W14 | MISCONCEPTION key `skewed_bst` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `bfs_visited_late` | `bfs_visited_late` | W1–W14 | MISCONCEPTION key `bfs_visited_late` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `quadratic_in` | `quadratic_in` | W1–W14 | MISCONCEPTION key `quadratic_in` | `UNCHANGED` | Yes (0 live rows; `player_progress.state.misconceptions`, `checkpoint_attempts`) | Keep ID; zero changes required |
| `big_o` | `big_o` | W1–W4 | COACH TOPIC `big_o` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `benchmark` | `benchmark` | W1–W4 | COACH TOPIC `benchmark` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `classes_primer` | `classes_primer` | W1–W4 | COACH TOPIC `classes_primer` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `dynamic_array` | `dynamic_array` | W1–W4 | COACH TOPIC `dynamic_array` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `linked_list` | `linked_list` | W1–W4 | COACH TOPIC `linked_list` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `stack_queue` | `stack_queue` | W1–W4 | COACH TOPIC `stack_queue` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| `ring_buffer` | `ring_buffer` | W1–W4 | COACH TOPIC `ring_buffer` | `UNCHANGED` | No (client-side coach metadata only) | Keep ID |
| — | `recursion` | W5–W14 | COACH TOPIC `recursion` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `binary_search` | W5–W14 | COACH TOPIC `binary_search` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `sorting` | W5–W14 | COACH TOPIC `sorting` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `hashing` | W5–W14 | COACH TOPIC `hashing` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `heap_pq` | W5–W14 | COACH TOPIC `heap_pq` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `trees` | W5–W14 | COACH TOPIC `trees` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `bst` | W5–W14 | COACH TOPIC `bst` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `graphs` | W5–W14 | COACH TOPIC `graphs` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `grid_bfs` | W5–W14 | COACH TOPIC `grid_bfs` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |
| — | `capstone` | W5–W14 | COACH TOPIC `capstone` | `NEW` | No (client-side coach metadata only) | Added in `bank-w05-w09.js` / `bank-w10-w14.js` |


### 3H. Term Projects (12 Slugs) & Project Steps (60 `slug:step_id` Pairs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `robot-scheduler` | `robot-scheduler` | W4–W14 | PROJECT #01: Robot Task Scheduler | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `gcode-editor` | `gcode-editor` | W4–W14 | PROJECT #02: G-Code Editor with Undo/Redo and Validation | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `sensor-indexer` | `sensor-indexer` | W4–W14 | PROJECT #03: Sensor Event Indexer | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `warehouse-robot` | `warehouse-robot` | W4–W14 | PROJECT #04: Warehouse Robot Item Lookup + Shortest Grid Path | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `vibration-spike` | `vibration-spike` | W4–W14 | PROJECT #05: Vibration Spike Detector with Sliding Window and Top-k | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `parts-inventory` | `parts-inventory` | W4–W14 | PROJECT #06: Parts Inventory with Prefix Search | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `fast-log-indexer` | `fast-log-indexer` | W4–W14 | PROJECT #07: Fast Log Indexer | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `factory-network` | `factory-network` | W4–W14 | PROJECT #08: Factory Network Maintenance Routes | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `elevator-controller` | `elevator-controller` | W4–W14 | PROJECT #09: Elevator Request Controller | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `welding-queue` | `welding-queue` | W4–W14 | PROJECT #10: Welding Cell Job Queue | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `teach-pendant` | `teach-pendant` | W4–W14 | PROJECT #11: Robot Arm Teach Pendant with Undo/Redo | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `parcel-conveyor` | `parcel-conveyor` | W4–W14 | PROJECT #12: Parcel Sorting Conveyor Simulation | `UNCHANGED` | Yes (0 student assignments; 12 `project_definitions` + 5,940 `project_step_variants` exist in DB) | Keep slug; starter code & prose repaired only (`outputKeys` key names/types 100% unchanged; 5,940 variants remain compatible) |
| `robot-scheduler:w04_naive` | `robot-scheduler:w04_naive` | W4 | PROJECT STEP #01 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `robot-scheduler:w07_improve1` | `robot-scheduler:w07_improve1` | W8 | PROJECT STEP #01 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `robot-scheduler:w09_improve2` | `robot-scheduler:w09_improve2` | W11 | PROJECT STEP #01 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `robot-scheduler:w12_graph` | `robot-scheduler:w12_graph` | W13 | PROJECT STEP #01 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `robot-scheduler:w14_bench` | `robot-scheduler:w14_bench` | W14 | PROJECT STEP #01 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `gcode-editor:w04_naive` | `gcode-editor:w04_naive` | W4 | PROJECT STEP #02 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `gcode-editor:w07_improve1` | `gcode-editor:w07_improve1` | W8 | PROJECT STEP #02 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `gcode-editor:w09_improve2` | `gcode-editor:w09_improve2` | W11 | PROJECT STEP #02 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `gcode-editor:w12_graph` | `gcode-editor:w12_graph` | W13 | PROJECT STEP #02 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `gcode-editor:w14_bench` | `gcode-editor:w14_bench` | W14 | PROJECT STEP #02 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `sensor-indexer:w04_naive` | `sensor-indexer:w04_naive` | W4 | PROJECT STEP #03 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `sensor-indexer:w07_improve1` | `sensor-indexer:w07_improve1` | W8 | PROJECT STEP #03 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `sensor-indexer:w09_improve2` | `sensor-indexer:w09_improve2` | W11 | PROJECT STEP #03 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `sensor-indexer:w12_graph` | `sensor-indexer:w12_graph` | W13 | PROJECT STEP #03 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `sensor-indexer:w14_bench` | `sensor-indexer:w14_bench` | W14 | PROJECT STEP #03 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `warehouse-robot:w04_naive` | `warehouse-robot:w04_naive` | W4 | PROJECT STEP #04 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `warehouse-robot:w07_improve1` | `warehouse-robot:w07_improve1` | W8 | PROJECT STEP #04 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `warehouse-robot:w09_improve2` | `warehouse-robot:w09_improve2` | W11 | PROJECT STEP #04 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `warehouse-robot:w12_graph` | `warehouse-robot:w12_graph` | W13 | PROJECT STEP #04 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `warehouse-robot:w14_bench` | `warehouse-robot:w14_bench` | W14 | PROJECT STEP #04 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `vibration-spike:w04_naive` | `vibration-spike:w04_naive` | W4 | PROJECT STEP #05 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `vibration-spike:w07_improve1` | `vibration-spike:w07_improve1` | W8 | PROJECT STEP #05 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `vibration-spike:w09_improve2` | `vibration-spike:w09_improve2` | W11 | PROJECT STEP #05 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `vibration-spike:w12_graph` | `vibration-spike:w12_graph` | W13 | PROJECT STEP #05 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `vibration-spike:w14_bench` | `vibration-spike:w14_bench` | W14 | PROJECT STEP #05 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parts-inventory:w04_naive` | `parts-inventory:w04_naive` | W4 | PROJECT STEP #06 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parts-inventory:w07_improve1` | `parts-inventory:w07_improve1` | W8 | PROJECT STEP #06 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parts-inventory:w09_improve2` | `parts-inventory:w09_improve2` | W11 | PROJECT STEP #06 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parts-inventory:w12_graph` | `parts-inventory:w12_graph` | W13 | PROJECT STEP #06 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parts-inventory:w14_bench` | `parts-inventory:w14_bench` | W14 | PROJECT STEP #06 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `fast-log-indexer:w04_naive` | `fast-log-indexer:w04_naive` | W4 | PROJECT STEP #07 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `fast-log-indexer:w07_improve1` | `fast-log-indexer:w07_improve1` | W8 | PROJECT STEP #07 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `fast-log-indexer:w09_improve2` | `fast-log-indexer:w09_improve2` | W11 | PROJECT STEP #07 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `fast-log-indexer:w12_graph` | `fast-log-indexer:w12_graph` | W13 | PROJECT STEP #07 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `fast-log-indexer:w14_bench` | `fast-log-indexer:w14_bench` | W14 | PROJECT STEP #07 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `factory-network:w04_naive` | `factory-network:w04_naive` | W4 | PROJECT STEP #08 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `factory-network:w07_improve1` | `factory-network:w07_improve1` | W8 | PROJECT STEP #08 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `factory-network:w09_improve2` | `factory-network:w09_improve2` | W11 | PROJECT STEP #08 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `factory-network:w12_graph` | `factory-network:w12_graph` | W13 | PROJECT STEP #08 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `factory-network:w14_bench` | `factory-network:w14_bench` | W14 | PROJECT STEP #08 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `elevator-controller:w04_naive` | `elevator-controller:w04_naive` | W4 | PROJECT STEP #09 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `elevator-controller:w07_improve1` | `elevator-controller:w07_improve1` | W8 | PROJECT STEP #09 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `elevator-controller:w09_improve2` | `elevator-controller:w09_improve2` | W11 | PROJECT STEP #09 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `elevator-controller:w12_graph` | `elevator-controller:w12_graph` | W13 | PROJECT STEP #09 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `elevator-controller:w14_bench` | `elevator-controller:w14_bench` | W14 | PROJECT STEP #09 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `welding-queue:w04_naive` | `welding-queue:w04_naive` | W4 | PROJECT STEP #10 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `welding-queue:w07_improve1` | `welding-queue:w07_improve1` | W8 | PROJECT STEP #10 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `welding-queue:w09_improve2` | `welding-queue:w09_improve2` | W11 | PROJECT STEP #10 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `welding-queue:w12_graph` | `welding-queue:w12_graph` | W13 | PROJECT STEP #10 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `welding-queue:w14_bench` | `welding-queue:w14_bench` | W14 | PROJECT STEP #10 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `teach-pendant:w04_naive` | `teach-pendant:w04_naive` | W4 | PROJECT STEP #11 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `teach-pendant:w07_improve1` | `teach-pendant:w07_improve1` | W8 | PROJECT STEP #11 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `teach-pendant:w09_improve2` | `teach-pendant:w09_improve2` | W11 | PROJECT STEP #11 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `teach-pendant:w12_graph` | `teach-pendant:w12_graph` | W13 | PROJECT STEP #11 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `teach-pendant:w14_bench` | `teach-pendant:w14_bench` | W14 | PROJECT STEP #11 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parcel-conveyor:w04_naive` | `parcel-conveyor:w04_naive` | W4 | PROJECT STEP #12 `w04_naive`: Week 4: Naive list version & measurement | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parcel-conveyor:w07_improve1` | `parcel-conveyor:w07_improve1` | W8 | PROJECT STEP #12 `w07_improve1`: Weeks 7–8: First improvement (sorting + binary search / hash) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parcel-conveyor:w09_improve2` | `parcel-conveyor:w09_improve2` | W11 | PROJECT STEP #12 `w09_improve2`: Weeks 9–11: Second improvement (heap or BST) | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parcel-conveyor:w12_graph` | `parcel-conveyor:w12_graph` | W13 | PROJECT STEP #12 `w12_graph`: Weeks 12–13: Graph / BFS part | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |
| `parcel-conveyor:w14_bench` | `parcel-conveyor:w14_bench` | W14 | PROJECT STEP #12 `w14_bench`: Week 14: Final benchmark — before vs after | `UNCHANGED` | Yes (0 submissions; 45 variants/step exist in `project_step_variants`) | Keep `(project_slug, step_id)`; exact `outputKeys` schema preserved |


### 3I. Algorithm Arena Labs (4 IDs)

| Old ID | New ID | Week | Activity | Change type | Existing DB data possible? | Migration action |
|---|---|---|---|---|---|---|
| `sorting-arena` | `sorting-arena` | W4–W11 | ALGO ARENA lab `sorting-arena` (interactive sandbox; zero XP/DB claims) | `UNCHANGED` | No (sandbox UI only) | Keep ID; zero changes required |
| `stack-queue-command` | `stack-queue-command` | W4–W11 | ALGO ARENA lab `stack-queue-command` (interactive sandbox; zero XP/DB claims) | `UNCHANGED` | No (sandbox UI only) | Keep ID; zero changes required |
| `hash-depot` | `hash-depot` | W4–W11 | ALGO ARENA lab `hash-depot` (interactive sandbox; zero XP/DB claims) | `UNCHANGED` | No (sandbox UI only) | Keep ID; zero changes required |
| `bst-sandbox` | `bst-sandbox` | W4–W11 | ALGO ARENA lab `bst-sandbox` (interactive sandbox; zero XP/DB claims) | `UNCHANGED` | No (sandbox UI only) | Keep ID; zero changes required |


---

## 4. Private Vault & Synthetic SQL Test Reference Audit

### 4A. `pyquest/.private/` Status on Disk
- **Workspace status:** `pyquest/.private/` does **NOT** exist on disk (confirmed via read-only directory scan and `find . -maxdepth 4 -name ".private*"` -> 0 results). Root `.gitignore` explicitly ignores `.private/` and `pyquest/.private/`, and `git ls-files` tracks 0 private files.
- **Expected out-of-repo private files** (referenced in `pyquest/SETUP.md`, `pyquest/FIRST_LESSON_CHECKLIST.md`, `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md`, `tools/platform-tests/README.md`):
  - `pyquest/.private/dsa-private-seed.sql` (DSA `teacher_answer_keys` + `grader_cases`)
  - `pyquest/.private/dsa-reference-solutions.json` (used by `tools/platform-tests/verify-pack-solutions.mjs`)
  - `pyquest/.private/project-variants-seed.sql` (12 CP2 + 12 DSA projects, 5,940 variants)
  - `pyquest/.private/platform-migration.sql` (combined idempotent production migration)
- **Zero-secret compliance:** Zero answer keys, hidden test expectations, or reference solutions exist in this repository or in this audit report.

### 4B. Private Vault Sync Checklist — `UNCHANGED` W1–W4 IDs Whose API / Answer Contract Changed In-Place
Even though these persistent IDs kept the **same ID string**, their Python function name, class name, method signature, or exact-match option text changed between `main` and `HEAD`. Because `public.grade_quiz_answer` (`pyquest/supabase-schema.sql:5131`) checks exact option string equality (`btrim(p_answer) = btrim(v_expected)`) and `public.grade_code_submission` executes `grader_cases` test expressions, **ALL 20 rows below MUST be updated in `pyquest/.private/platform-migration.sql` alongside the 173 net-new W1–W14 vault keys**:

| ID | Category | Old `main` Contract | New `HEAD` Contract | Vault Tables Requiring Update |
|---|---|---|---|---|
| `dsa-w01-onboard` | W1 CORE `code` | `count_scan_steps(readings, target) -> int` | `linear_scan_count(ids, target) -> (found, steps)` | `teacher_answer_keys`, `grader_cases` |
| `dsa-w01-chal-beat-duplicates` | W1 CHALLENGE `measure_ops` | Sorted list of duplicates | Order-of-first-repeat + falsy `0` test | `grader_cases` |
| `dsa-w02-classes-2` | W2 PRACTICE `build_structure` | `TelemetryBuffer` (`record`, `__len__`, `__getitem__`, `latest`) | `FaultRegistry` (`add`, `clear`, `has`, `__len__`, `all_sorted`) | `teacher_answer_keys`, `grader_cases` |
| `dsa-w02-build-dynarray` | W2 CORE `build_structure` | `@property capacity`, `get(i)`, `set(i, v)` | Plain `capacity()`, `__getitem__(i)` | `grader_cases` |
| `dsa-w02-prac-trace-bounds` | W2 PRACTICE `trace_structure` | `DynamicArray(cap=2)`, reads `a._capacity` | `DynamicArray(initial_capacity=2)`, calls `a.capacity()` | `grader_cases` |
| `dsa-w02-chal-beat-plus1` | W2 CHALLENGE `measure_ops` | `class GrowableArray` | `class DynamicArray` | `grader_cases` |
| `dsa-w02-chal-insert-at` | W2 CHALLENGE `build_structure` | `class ShiftDynamicArray` | `class DynamicArray` + `capacity()` | `grader_cases` |
| `dsa-w03-build-linked-list` | W3 CORE `build_structure` | `Node(value, next=None)`, no `contains`/`pop_head` | `Node(value, next_node=None)` + `contains()` + `pop_head()` | `grader_cases` |
| `dsa-w03-build-robot-trail` | W3 CORE `build_structure` | `prepend`, `contains`, `delete` | `record`, `undo`, `delete_waypoint` | `grader_cases` |
| `dsa-w03-prac-edge-delete` | W3 PRACTICE `build_structure` | `UndoList.pop_head` + `delete_all` | `LinkedList.delete` + `delete_all` | `grader_cases` |
| `dsa-w03-prac-insert-after` | W3 PRACTICE `build_structure` | `Chain.insert_after(target, new_value)` | `LinkedList.insert_after(target, value)` | `grader_cases` |
| `dsa-w04-build-stack-gcode` | W4 CORE `build_structure` | `check_gcode_brackets(program)` | `validate_gcode_brackets(line)` | `grader_cases` |
| `dsa-w04-build-ringbuffer` | W4 CORE `build_structure` | No `items_in_order()` | Added `items_in_order()` tested in visible harness | `grader_cases` |
| `dsa-w04-chal-arm-undo-redo` | W4 CHALLENGE `build_structure` | `ArmHistory(initial_pose)`, `move`, `current` | `DualStackUndo()`, `do(action)` | `grader_cases` |
| `dsa-w01-chk-v2-q1` | W1 CHK-SUB `concept` | Exact answer string `'O(n)'` | Exact answer string `'O(n) expected'` | `teacher_answer_keys` |
| `dsa-w01-chk-v2-q2` | W1 CHK-SUB `concept` | Old `count_ops is deterministic...` option | Reworded `PyQuest's cost model is repeatable...` option | `teacher_answer_keys` |
| `dsa-w02-chk-v0-c1` | W2 CHK-SUB `build_structure` | `DynamicArray.get(i)` | `DynamicArray.__getitem__(index)` | `grader_cases` |
| `dsa-w03-chk-v1-c1` | W3 CHK-SUB `build_structure` | `UndoTrail.push_step / undo_step` | `RobotTrail.record / undo` | `grader_cases` |
| `dsa-w03-chk-v2-c1` | W3 CHK-SUB `build_structure` | `WaypointChain.prepend / delete` | `RobotTrail.record / delete_waypoint` | `grader_cases` |
| `dsa-w04-chk-v0-c1` | W4 CHK-SUB `build_structure` | `is_balanced_gcode(text)` | `validate_gcode_brackets(line)` | `grader_cases` |
| `dsa-w04-chk-v1-c1` | W4 CHK-SUB `build_structure` | No `items_in_order()` | Added `items_in_order()` | `grader_cases` |

*(Note: `dsa-w01-prac-growth-classes` reordered its options array, but all 5 option strings are unchanged, so `grade_quiz_answer` exact-text comparison continues to work without key edits. All 6 `REPLACED` W1 checkpoint sub-IDs, 4 `REPLACED` W2 checkpoint sub-IDs, and 1 `REPLACED` W4 checkpoint sub-ID also require full vault replacement.)*

### 4C. `tools/platform-tests/db-sql/` References
- `tools/platform-tests/db-sql/platform-scenarios.sql` references only synthetic test fixture IDs (`dsa-test-q1`, `dsa-test-bug1`, `dsa-test-dec1`, `dsa-test-code1`, `dsa-chk-var1`, `dsa-chk-mis1`, `dsa-diag-1`, `dsa-diag-2`, `dsa-step6-build1`, `dsa-step6-measure1`, `dsa-step6-trace-q1`, `dsa-step6-trace-fix1`, `dsa-step6-chk-q1`, `dsa-step6-diag1`, `dsa-step6-diag2`) plus the unchanged container ID `dsa-diag-warmup`. **Zero** references to any renamed, replaced, or retired production DSA ID.

---

## 5. Strategy Evaluation (Options A, B, C, D) for Every `RENAMED`, `REPLACED`, and `RETIRED` ID

We explicitly evaluate all four migration options for every non-`UNCHANGED` / non-`NEW` ID:

- **Option A — Keep old persistent ID and change only display metadata:** Preserves 100% DB key continuity, zero migration SQL, zero double-XP risk — **HOWEVER**, breaks `private.infer_item_week` (`pyquest/supabase-schema.sql:3352`), which parses `dsa-w(01..14)-` directly from the item ID string whenever `public.activities` / `teacher_answer_keys` lacks an override! Moving `dsa-w01-classes-1` to Week 2 while keeping the `w01` slug would misclassify its week as Week 1 in fallback inference and confuse instructors/students reading deep-links (`#play-build-dsa-w01-classes-1` inside Week 2).
- **Option B — Alias mapping (`old ID -> canonical new ID`):** Already built into the platform in **two** places:
  1. **Server:** `private.canonicalize_activity_id(p_activity_id)` (`pyquest/supabase-schema.sql:3214–3265`, currently holding 18 legacy CP1 quiz aliases).
  2. **Client:** `manifest.js` `modes.quizAliases` / `PQC.QUIZ_ALIAS_MAP` consumed by `canonicalActivityId()` (`pyquest/engine/pyquest-core.js:2285–2309`).
  When aliased, any student who completed `old_id` cannot double-claim XP on `new_id` **IF** historical rows were written under the canonical ID — **CAVEAT:** if historical `reward_claims` / `attempts` / `player_progress.state.done` rows were ALREADY written under `old_id` before the alias existed, Option B alone maps *new* calls on `old_id -> new_id`, NOT existing stored `old_id` rows unless `isClaimed()` / `S.done` and SQL `reward_claims` also resolve aliases (or Option C rewrites existing rows once)!
- **Option C — Database migration (transactional SQL rewrite):** Rewrites existing rows in `attempts`, `reward_claims`, `challenge_attempts`, `player_progress.state`, `mastery`, and recomputes `league_evidence` via `private.refresh_student_course_metrics`. Gives 100% clean canonical state, eliminates double-XP and broken badge predicates permanently, but requires explicit collision handling when two old IDs merge into one (`dsa-w01-build-fault-registry` + old `dsa-w02-classes-2`).
- **Option D — Retire old content while preserving historical records:** Removes the item from the active pack UI and answer vault, leaving any historical `reward_claims` / `attempts` rows untouched so previously earned XP and mastery evidence are never revoked.

### 5A. Per-ID Evaluation Matrix

| Old ID -> New ID | Change Type | Option A (Keep Old ID) | Option B (Alias Map) | Option C (DB Migration) | Option D (Retire & Preserve) | Recommended Strategy (0 Live Rows — Verified) | Recommended Strategy (>0 Live Rows — Contingency) |
|---|---|---|---|---|---|---|---|
| `dsa-w01-classes-1` -> `dsa-w02-classes-1` | `RENAMED` | **Reject:** `w01` slug conflicts with W2 placement & `infer_item_week` regex fallback. | **Good complement:** Add `'dsa-w01-classes-1' -> 'dsa-w02-classes-1'` in `canonicalize_activity_id` + `manifest.js` `quizAliases`. | **Best for >0 rows:** Rewrite `activity_id`/`item_id`/`S.done` + `week=2`, `topic='dsa_w02_arrays'`, recompute league. Preserves `classes-ready` badge & blocks double-XP. | **Reject:** Identical `SensorReading` task; retiring forces students to redo it for double XP and breaks `classes-ready`. | **Clean cutover** (keep `dsa-w02-classes-1`, delete old vault key) + optionally add Option B bookmark/deep-link alias. | **Option C + Option B:** Transactional SQL rewrite (`ON CONFLICT DO NOTHING`) + canonical alias so old URLs/localStorage drafts resolve cleanly and 0 double-XP is possible. |
| `dsa-w01-build-fault-registry` -> `dsa-w02-classes-2` | `RENAMED` *(into existing slot)* | **Reject:** `w01` slug conflicts with W2 placement. | **Partial only (collision hazard):** If a student solved BOTH `dsa-w01-build-fault-registry` AND old `dsa-w02-classes-2` (`TelemetryBuffer`), naive alias hides one claim or conflicts. | **Best for >0 rows (collision-safe):** `UPDATE ... WHERE NOT EXISTS` existing `dsa-w02-classes-2`; if student already had both, preserve old `dsa-w01-build-fault-registry` row as historical (Option D) while keeping `dsa-w02-classes-2` completed -> 0 XP lost, 0 double-XP! | **Fallback only** for the colliding second row when a student completed both. | **Clean cutover** (delete `dsa-w01-build-fault-registry` vault key; replace `dsa-w02-classes-2` vault with `FaultRegistry`). | **Option C (collision-safe) + Option B:** Migrate `dsa-w01-build-fault-registry` -> `dsa-w02-classes-2` only for students lacking `dsa-w02-classes-2`; keep duplicate as historical (Option D) if both existed. |
| `dsa-w02-classes-2` (old `TelemetryBuffer` -> new `FaultRegistry`) | `REPLACED` *(in-place)* | **Already chosen by branch** (same ID kept for W2 Classes Primer 2). | **Not applicable** (same ID string). | **Not needed** if old completion is honored as "Classes Primer 2 done"; if instructor wanted students to re-complete `FaultRegistry`, must use `reward_version=2` or a new ID (e.g. `dsa-w02-build-fault-registry`). | **Cleanest if >0 rows:** Actually, for >0 rows, giving `FaultRegistry` a distinct new ID (`dsa-w02-build-fault-registry`) and retiring old `dsa-w02-classes-2` avoids semantic mismatch completely. | **Clean cutover** (0 rows -> safe to reuse `dsa-w02-classes-2` for `FaultRegistry`, updating vault keys/grader cases). | **Preserve existing `dsa-w02-classes-2` completion** (no XP revoked, `classes-ready` badge intact, no double-XP); OR rename new task to `dsa-w02-build-fault-registry` and retire old `dsa-w02-classes-2` (Option D). |
| `dsa-w01-trace-lookup` -> `dsa-w01-trace-scan` | `REPLACED` *(new ID)* | **Reject:** Old task traced OOP `SensorReading`/`SensorLog` classes; new task traces plain Python list linear scan. | **Reject for XP equivalence** (genuinely different zero-OOP pedagogy), unless instructor intentionally waives W1 trace for legacy students. | **Not recommended** (different task). | **Best for >0 rows:** Retire `dsa-w01-trace-lookup` preserving historical XP/attempts; expose `dsa-w01-trace-scan` as new W1 CORE mission. | **Clean cutover** (delete `dsa-w01-trace-lookup` vault key; seed `dsa-w01-trace-scan`). | **Option D:** Retire `dsa-w01-trace-lookup` preserving historical rows; students may complete `dsa-w01-trace-scan` as new content (or optionally alias via Option B if instructor prefers zero extra work for legacy students). |
| `dsa-w01-prac-classes-self` -> `—` | `RETIRED` | **Reject:** OOP removed from W1. | **Not applicable** (no 1:1 replacement). | **Reject** (never delete earned student XP). | **Best:** Retire from UI & vault; preserve historical `reward_claims`/`attempts`. | **Clean cutover** (delete old vault key). | **Option D:** Retire from UI; keep historical DB rows untouched so earned XP/league metrics stay intact. |
| `dsa-w01-prac-edge-registry` -> `—` | `RETIRED` | **Reject:** OOP removed from W1. | **Not applicable.** | **Reject.** | **Best:** Retire from UI & vault; preserve historical rows. | **Clean cutover** (delete old vault key & grader case). | **Option D:** Retire from UI; preserve historical DB rows. |
| `dsa-w02-prac-shift-count` -> `—` | `RETIRED` | **Reject:** Intentionally removed to keep W2 PRACTICE lean after moving `FaultRegistry` & `concept-amortized` into W2 PRACTICE. | **Not applicable.** | **Reject.** | **Best:** Retire from UI & vault; preserve historical rows. | **Clean cutover** (delete old vault key). | **Option D:** Retire from UI; preserve historical DB rows. |
| 11 `REPLACED` W1/W2/W4 Checkpoint Sub-IDs (`dsa-w01-chk-v0-q2`, `v0-c1`, `v1-q1`, `v1-q2`, `v1-c1`, `v2-c1`; `dsa-w02-chk-v1-q1`, `v1-q2`, `v1-c1`, `v2-c1`; `dsa-w04-chk-v2-c1`) | `REPLACED` *(in-place sub-IDs)* | **Already chosen by branch** (preserves `dsa-wXX-chk-v{0,1,2}-{q1,q2,c1}` slot naming). | **Not applicable.** | **Only required if an `in_progress` checkpoint attempt spans deploy:** expire/close open W1–W4 `in_progress` `checkpoint_attempts` before vault swap so no student grades an old variant against new keys! | **Safe for submitted attempts:** `checkpoint_attempts.item_results` stores immutable graded JSON snapshots; already-submitted grades never change. | **Clean cutover** (0 attempts -> rebuild all 11 sub-ID vault rows cleanly). | **Close/cancel any `status = 'in_progress'` W1–W4 `checkpoint_attempts`** during maintenance window before replacing vault keys; leave `status = 'submitted'` attempts & `checkpoints` grades untouched. |

### 5B. Summary Decision: Scenario 1 vs Scenario 2
- **Scenario 1 — 0 Production DSA Student Rows (VERIFIED LIVE ON `pyquest-platform`):**
  1. Freeze all `HEAD` IDs permanently from this point forward (Mission-ID Freeze).
  2. Rebuild and run `pyquest/.private/platform-migration.sql` to delete the 6 obsolete W1–W2 vault keys (`dsa-w01-classes-1`, `dsa-w01-trace-lookup`, `dsa-w01-build-fault-registry`, `dsa-w01-prac-classes-self`, `dsa-w01-prac-edge-registry`, `dsa-w02-prac-shift-count`), update the 21 API/wording-changed W1–W4 vault items/sub-items, replace the 11 replaced W1/W2/W4 checkpoint sub-items, and seed all 185 new W1–W14 vault items/sub-items (**exact target: `255` `teacher_answer_keys` and `131` `grader_cases` for `course_id = 'dsa'`**).
  3. Zero student-table SQL migration needed. (Optionally keep `dsa-w01-classes-1 -> dsa-w02-classes-1` in `private.canonicalize_activity_id` only if external links/bookmarks ever referenced it.)
- **Scenario 2 — >0 Production DSA Student Rows (Contingency Playbook):**
  1. Put DSA class in a brief maintenance window and re-verify row counts before cutover.
  2. Run a single transactional SQL migration implementing **Option C** for `dsa-w01-classes-1 -> dsa-w02-classes-1` and collision-safe `dsa-w01-build-fault-registry -> dsa-w02-classes-2` across `attempts`, `reward_claims`, `challenge_attempts`, and `player_progress.state` (patching `done`, `rewardClaims`, `evidence`), then run `private.refresh_student_course_metrics(student_id, 'dsa')` for every affected student.
  3. Add **Option B** aliases (`'dsa-w01-classes-1' -> 'dsa-w02-classes-1'`, `'dsa-w01-build-fault-registry' -> 'dsa-w02-classes-2'`) in both `private.canonicalize_activity_id` (`pyquest/supabase-schema.sql:3241`) and `manifest.js` `modes.quizAliases` so any cached browser `localStorage` state resolves seamlessly on reload with **0 double-XP**.
  4. Apply **Option D** to `dsa-w01-trace-lookup`, `dsa-w01-prac-classes-self`, `dsa-w01-prac-edge-registry`, and `dsa-w02-prac-shift-count` (keep historical rows immutable).
  5. Close any `status = 'in_progress'` W1–W4 `checkpoint_attempts` before swapping checkpoint sub-ID vault keys.

---

## 6. Orphan & Cross-Reference Integrity Audit

Every executable reference across `pyquest/packs/dsa/` and `pyquest/engine/` was checked programmatically against `HEAD`:

| Check | Scope | Result | Evidence |
|---|---|---|---|
| **Badge predicates (`manifest.js:913–921`)** | All 5 badges: `first-mission`, `classes-ready`, `pointer-tracer`, `ring-engineer`, `grid-navigator` | **PASS — 0 orphaned IDs** | `classes-ready` updated from `dsa-w01-classes-1` -> `dsa-w02-classes-1` + `dsa-w02-classes-2`; `pointer-tracer` -> `dsa-w03-trace-pointers`; `ring-engineer` -> `dsa-w04-build-ringbuffer`; `grid-navigator` -> `dsa-w13-build-shortest-path`. All 5 referenced IDs exist in `HEAD`. *(Note: see `DSA_XP_MIGRATION_AUDIT.md` Blocker #1 — badges currently cannot unlock until `ALLOWED_FAMILIES` in `pyquest-core.js` is fixed!)* |
| **Skill IDs across all 135 items + 126 checkpoint sub-IDs** | 16 `SKILLS` in `manifest.js:40–57` | **PASS — 0 invalid/orphaned skills** | `classes_primer` aligned to `week: 2` in `manifest.js:43` (previously `week: 1`), removed from W1 `skills`, and retained in W2–W3. |
| **Week IDs & `topicId`s across all 135 items** | 14 `WEEKS` (`w1..w14`, `dsa_w01_measure..dsa_w14_capstone`) | **PASS — 0 invalid/orphaned topics** | All 14 `worldId` and `topicId` values unchanged from `main`; W5–W14 promoted `coming_soon -> ready`. |
| **`review-bridge.js` DSA skill & Classes Primer mapping** | `pyquest/engine/review-bridge.js:76–93, 736–796` | **PASS — 0 orphaned IDs or week mismatches** | All 16 DSA skills match `manifest.js` 1:1 (including `classes_primer` -> `week: 2`). `findClassesPrimerItems()` resolves live W2 items: `dsa-w02-classes-1`, `dsa-w02-build-dynarray`, `dsa-w02-classes-2`, `dsa-w02-prac-trace-bounds`. All 9 `review_prerequisites` (`cp1:dicts`, `cp1:functions`, `cp1:lists`, `cp1:loops`, `cp1:strings`, `cp2:adv_funcs`, `cp2:contracts`, `cp2:decomposition`, `cp2:dict_pipeline`) resolve cleanly via `PQReviewBridge`. |
| **Coach topics & `weekToTopics`** | `manifest.js:611–644` + all 3 banks | **PASS — 0 missing coach topics** | `dsa_w01_measure` removed `classes_primer` -> `["big_o","benchmark"]`; W5–W14 now map to their 10 new dedicated coach topics (`recursion`, `binary_search`, `sorting`, `hashing`, `heap_pq`, `trees`, `bst`, `graphs`, `grid_bfs`, `capstone`). |
| **Grep for all 6 removed/renamed old IDs across repo** | `dsa-w01-classes-1`, `dsa-w01-trace-lookup`, `dsa-w01-build-fault-registry`, `dsa-w01-prac-classes-self`, `dsa-w01-prac-edge-registry`, `dsa-w02-prac-shift-count` | **PASS — 0 occurrences in runtime JS/HTML/SQL** | Only historical audit/plan documentation (`spring/dsa/DSA_AUDIT.md`, `DSA_COMPLEXITY_AUDIT.md`, `DSA_PREREQUISITE_MATRIX.md`, `DSA_REDESIGN_PLAN.md`, `DSA_SPRING_PYQUEST_MAP.md`, and legacy note in `tools/platform-tests/README.md:86`) mentions the old IDs. |
