# Retraa diagrams

[Return to the project guide](../README.md)

## System architecture

The browser renders the React views. During development, Vite serves the client and forwards API and upload requests to Express. The built client can also be served by Express. All business data stays on the computer running the server.

```mermaid
flowchart TD
    Players["Buyer or seller"] --> UI["React views and React Router"]
    Admin["Admin"] --> UI
    UI --> QR["Local QR generator<br/>Demo text only"]
    UI --> Assets["Bundled fonts and catalogue images"]
    UI -->|HTTP| Proxy["Vite proxy in development"]
    Proxy --> API["Express routes"]
    API --> Guard["JWT session, permissions and validation"]
    Guard --> Controllers["Controllers"]
    Controllers --> Models["Product and order models"]
    Models --> DB[("SQLite database")]
    Controllers -->|Accounts and statistics| DB
    Guard --> Upload["Multer and Sharp"]
    Upload --> Files["Local product photos and private payment proofs"]
    Init["First startup<br/>Schema and demo seed"] --> DB
```

## Entity relationship diagram

A user can sell many items and place many orders. An order can contain products from multiple sellers. Each order item records the price, title and image at purchase. The product can appear in a later order if an earlier one is cancelled.

```mermaid
erDiagram
    users ||--o{ products : lists
    categories ||--o{ products : classifies
    users ||--o{ cart_items : saves
    products ||--o{ cart_items : appears_in
    users ||--o{ orders : places
    orders ||--|{ order_items : contains
    products ||--o{ order_items : identifies
    users ||--o{ order_items : sells
    orders ||--|| payments : has
    users o|--o{ payments : reviews

    users {
        int id PK
        string full_name
        string username UK
        string email UK
        string password_hash
        string role
        boolean active
        datetime created_at
    }
    categories {
        int id PK
        string name UK
        datetime created_at
    }
    products {
        int id PK
        int seller_id FK
        int category_id FK
        string title
        string description
        int price
        string condition
        string image
        string approval
        string status
        boolean featured
        datetime created_at
        datetime updated_at
    }
    cart_items {
        int user_id PK, FK
        int product_id PK, FK
        datetime created_at
    }
    orders {
        int id PK
        int buyer_id FK
        string full_name
        string phone
        string address
        string city
        int total
        string delivery_status
        datetime created_at
        datetime updated_at
    }
    order_items {
        int order_id PK, FK
        int product_id PK, FK
        int seller_id FK
        string title
        string image
        int price
        datetime created_at
    }
    payments {
        int id PK
        int order_id FK, UK
        string method
        string reference UK
        string screenshot
        string status
        int reviewed_by FK
        datetime created_at
        datetime updated_at
    }
```

## Order lifecycle

Stock is reserved at checkout. Verification marks it sold. Rejection and cancellation release all items in that order.

```mermaid
stateDiagram-v2
    [*] --> Placed
    Placed --> Verified : Admin verifies payment
    Placed --> Cancelled : Admin rejects or cancels
    Verified --> Processing
    Verified --> Cancelled
    Processing --> Cancelled
    Processing --> Shipped
    Shipped --> OutForDelivery
    OutForDelivery --> Delivered
    Delivered --> [*]
    Cancelled --> [*]
```
