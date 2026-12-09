# erDiagram 复现样例

用户反馈：下面这段 mermaid 在 super-markdown-reader 中没有被渲染成 ER 图。

```mermaid
erDiagram
  tc_signals ||--o| tc_cases : "signal_id 至多一张"
  tc_cases |o--o| tc_cases : "supersedes_case_id"
  tc_cases ||--o{ tc_recommendations : "选项"
  tc_cases ||--o{ tc_assignments : "指派"
  tc_cases ||--o{ tc_work_refs : "链接"
  tc_cases ||--o{ tc_gates : "决议"
  tc_cases ||--o{ tc_feedback : "反馈"
  tc_assignments ||--o{ tc_attempts : "叫醒"
  tc_assignments |o--o{ tc_gates : "assignment_id 可空"
  tc_assignments |o--o{ tc_feedback : "assignment_id 可空"
  tc_assignments |o--o{ tc_receipts : "assignment_id"
  tc_attempts ||--o{ tc_receipts : "attempt_id"
  tc_work_refs |o--o{ tc_gates : "work_ref_id 可空"
  tc_person_bindings ||--o{ tc_cases : "decision_person_id"
  tc_person_bindings ||--o{ tc_assignments : "person_id"
  tc_work_refs |o--o| project_workitem : "workitem_id 可空"
  tc_person_bindings ||--|| harness_user : "user_id"

  tc_signals {
    uuid id PK
    string idempotency_key UK
    string source_event_id
    string work_kind
    string spec_hash
  }
  tc_cases {
    uuid id PK
    uuid signal_id FK
    uuid supersedes_case_id FK
    string decision_person_id FK
    string work_kind
    string status
  }
  tc_recommendations {
    uuid case_id FK
    int rank
    string person_id
    string stance
  }
  tc_assignments {
    uuid id PK
    uuid case_id FK
    string person_id FK
    string role
    string work_kind
    string status
  }
  tc_attempts {
    uuid id PK
    uuid assignment_id FK
    string state
    string tool_scope
    string adapter_ref
  }
  tc_gates {
    uuid id PK
    uuid case_id FK
    uuid assignment_id FK
    uuid work_ref_id FK
    string actor_person_id
    string decision
    string target_project_id
  }
  tc_work_refs {
    uuid id PK
    uuid case_id FK
    string origin
    string workitem_id
    string idempotency_key UK
    string local_status
  }
  tc_feedback {
    uuid id PK
    uuid case_id FK
    uuid assignment_id FK
    string kind
    string action
  }
  tc_receipts {
    uuid attempt_id FK
    uuid assignment_id FK
    string outcome
    bool accepted
  }
  tc_person_bindings {
    string person_id PK
    string user_id FK
    string employment
  }
  tc_route_rules {
    string work_kind PK
    string project_id PK
  }
  tc_sync_cursors {
    string project_id PK
    string cursor
  }
```
