# Database Schema Diagram (Task S3)

~~~mermaid
erDiagram
    companies ||--o{ users : employs
    companies ||--o{ areas : manages
    companies ||--o{ plan_rates : defines
    companies ||--o{ customers : serves
    areas ||--o{ customers : groups
    customers ||--o{ bills : receives
    users ||--o{ bills : creates
    bills ||--o{ payments : settles
    users ||--o{ payments : records
    customers ||--o{ messages : receives
    users ||--o{ messages : triggers

    companies {
        string id PK
        string name
        datetime created_at
    }
    users {
        string id PK
        string company_id FK
        string name
        string email
        string password_hash
        enum role
    }
    plan_rates {
        string id PK
        string company_id FK
        enum plan_type
        decimal monthly_rate
    }
    areas {
        string id PK
        string company_id FK
        string name
        string collection_day
    }
    customers {
        string id PK
        string company_id FK
        string area_id FK
        string name
        string whatsapp_number
        string address
        enum plan_type
        boolean is_active
        boolean opted_out
    }
    bills {
        string id PK
        string company_id FK
        string customer_id FK
        string created_by_id FK
        string billing_month
        decimal amount_due
        decimal amount_paid
        datetime due_date
        enum status
    }
    payments {
        string id PK
        string company_id FK
        string bill_id FK
        string recorded_by_id FK
        decimal amount
        enum method
        datetime paid_at
    }
    messages {
        string id PK
        string company_id FK
        string customer_id FK
        string sent_by_id FK
        string template_name
        enum status
        int retry_count
        datetime scheduled_for
        datetime sent_at
    }
~~~
