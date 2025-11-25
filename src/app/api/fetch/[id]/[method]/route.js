import { Pool } from "pg";

export async function GET(request, { params }) {
    let { id, method} = await params;
    method = method.toLowerCase();

    let client;
    let resp;

    try {
        const pool = new Pool({ connectionString: process.env.DB_URL, application_name: "NextJS-Server" });
        client = await pool.connect();
        if (!id || !method) {
            return new Response("Missing required parameters (id or method)", { status: 400 });
        }

        let queryText;
        let queryValues = [id];

        if (["publicipv6", "privateipv6", "ipv4", "all"].includes(method)) {
            const selectColumns = method === "all" ? "*" : method;
            queryText = `SELECT ${selectColumns} FROM public.device_network_info WHERE deviceid=$1;`;
        } else if (method === "default") {
            queryText = `SELECT defaultaddress FROM public.devices WHERE deviceid=$1;`;
        } else {
            return new Response("Invalid method parameter", { status: 400 });
        }

        const result = await client.query(queryText, queryValues);
        
        if (result.rows.length === 0) {
            resp = new Response("User Not Found", { status: 404 });
        } else {
            const ips = result.rows[0];
            resp = new Response(JSON.stringify(ips), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

    } catch (e) {
        console.error("Database Error:", e);
        resp = new Response("Internal Server Error While Connecting to DB", { status: 500 });
    } finally {
        if (client) {
            client.release();
        }
    }
    
    return resp;
}