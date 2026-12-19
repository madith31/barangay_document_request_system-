# Entity relationship diagram

![Entity relationship diagram](images/erd.png)

## Relationships

- One **resident** has zero or many **document requests**. Each request belongs to exactly one resident.
- One **document type** has zero or many **document requests**. Each request is for exactly one document type.

Both foreign keys use `ON DELETE RESTRICT`. The database refuses to delete a resident or document type that still has requests, and the API answers `409`.

## Editable version

GitHub draws this diagram automatically.

```mermaid
erDiagram
    residents ||--o{ document_requests : makes
    document_types ||--o{ document_requests : "is requested in"

    residents {
        int id PK
        varchar first_name
        varchar middle_name "optional"
        varchar last_name
        date birth_date
        enum sex
        enum civil_status
        varchar address
        varchar purok
        varchar contact_number
        varchar email "optional"
        timestamp created_at
        timestamp updated_at
    }
    document_requests {
        int id PK
        varchar reference_no UK
        int resident_id FK
        int document_type_id FK
        varchar purpose
        tinyint copies
        decimal total_fee
        enum status
        varchar remarks "optional"
        timestamp requested_at
        timestamp released_at "optional"
        timestamp updated_at
    }
    document_types {
        int id PK
        varchar name UK
        varchar description
        varchar requirements
        decimal fee
        tinyint processing_days
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
```

## Design notes

- `total_fee` is stored on the request. If the barangay changes a fee later, past requests keep the amount that was charged.
- `reference_no` is unique and contains the year and the row's ID, such as `BR-2026-0017`.
