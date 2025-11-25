# Dynamic IP Address Updater

A lightweight Dynamic DNS-like service built with **Next.js** and **CockroachDB**. It manages connectivity for devices with dynamic IPv4/IPv6 addresses, providing a minimal dashboard for monitoring and a robust API for self-reporting network status.

## 🚀 Features

* **Centralized Dashboard:** A minimal UI that lists all registered devices.
* **Click-to-Copy:** Easily copy complex IPv6 or IPv4 addresses directly from the dashboard with a single click.
* **Dual Stack & Private Networking:** Tracks Public IPv6, Private IPv6, and standard IPv4 addresses separately.
* **Granular API:** Fetch specific IP types (just the public V6, or just the V4) via dynamic routes.
* **Port Management:** (In Progress) Database support for tracking specific service ports per device.

## 🛠️ Tech Stack

* **Framework:** [Next.js](https://nextjs.org/) (React)
* **Database:** [CockroachDB](https://www.cockroachlabs.com/) (PostgreSQL Compatible)
* **Language:** TypeScript / JavaScript
* **Styling:** CSS Modules / Tailwind CSS

## 📖 API Reference

### 1. Fetch All Devices

Retrieves a list of all devices registered in the system.

* **Endpoint:** `GET /api/fetch`
* **Response:** Returns an array of devices joining `devices` and `network_info` tables.

### 2. Fetch Specific Device IP

Get specific network details for a single device.

* **Endpoint:** `GET /api/fetch/[id]/[method]`
* **Parameters:**
  * `id`: The unique `deviceId` (UUID)
  * `method`: The type of data to fetch. Options:
    * `pubipv6` (Public IPv6)
    * `privipv6` (Private IPv6)
    * `ipv4` (Standard IPv4)
    * `all` (Returns all network info)
* **Example:** `GET /api/fetch/123e4567-e89b-12d3-a456-426614174000/pubipv6`

### 3. Update Device Info

Updates the network information for a specific device.

* **Endpoint:** `POST /api/update/[id]`
* **Body:**

  ```json
  {
    "publicipv6": "2001:0db8:...",
    "privateipv6": "fe80::...",
    "ipv4": "192.168.1.50"
  }
  ```

## 💾 Database Schema

The system uses three relational tables in CockroachDB to organize data, using UUIDs as primary keys.

### 1\. `devices`

Stores the core identity of the hardware.

```sql
CREATE TABLE devices (
    deviceId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deviceName VARCHAR(255) NOT NULL,
    defaultAddress VARCHAR(255),
    lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2\. `network_info`

Stores the dynamic IP data, linked to the device.

```sql
CREATE TABLE network_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deviceID UUID REFERENCES devices(deviceId),
    publicipv6 VARCHAR(255),
    privateipv6 VARCHAR(255),
    ipv4 VARCHAR(45)
);
```

### 3\. `ports`

Tracks specific ports for services (e.g., SSH, Web Server).
*(TODO: Future implementation to redirect website traffic directly to these ports)*

```sql
CREATE TABLE ports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deviceID UUID REFERENCES devices(deviceId),
    port INTEGER
);
```

## ⚡ Getting Started

### Prerequisites

  * Node.js (v18+)
  * CockroachDB (Local or Cloud)

### Installation

1.  **Clone the repository**

    ```bash
    git clone [https://github.com/yourusername/dynamic-ip-updater.git](https://github.com/yourusername/dynamic-ip-updater.git)
    cd dynamic-ip-updater
    ```

2.  **Install dependencies**

    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Configure Environment Variables**
    Create a `.env.local` file:

    ```env
    DATABASE_URL="postgresql://user:password@localhost:26257/mydb"
    ```

4.  **Run the development server**

    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000) to view the dashboard.

## 💡 Usage Example

**Scenario:** You have a home server with UUID `a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11` and want to update its IPs automatically.

**Script on Server:**

```bash
# Example update script
curl -X POST [https://your-site.com/api/update/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11](https://your-site.com/api/update/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11) \
  -H "Content-Type: application/json" \
  -d '{"publicipv6": "2001:db8::1", "ipv4": "192.168.1.20"}'
```

**Fetch just the IPv6 for SSH:**

```bash
curl [https://your-site.com/api/fetch/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/pubipv6](https://your-site.com/api/fetch/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/pubipv6)
```

```
