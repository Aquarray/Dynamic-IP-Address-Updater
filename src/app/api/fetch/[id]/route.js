import { Pool } from "pg";
import { NextResponse } from 'next/server'; 
export async function GET(request, {params}) { 
    let client; 
    const {id} = await params;
    try {
        const pool = new Pool({
            connectionString: process.env.DB_URL,
            application_name: "NextJS-Server"
        });
        client = await pool.connect();
        const result = await client.query("SELECT defaultaddress FROM public.devices WHERE deviceid=$1;", [id]);
        return NextResponse.json(result.rows, { status: 200 });

    } catch (e) {
        console.error("Database Error:", e);
        return new Response("Internal Server Error", { status: 500 });

    } finally {
        if (client) {
            client.release();
        }
    }
}