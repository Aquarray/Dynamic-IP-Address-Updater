import { Pool } from "pg";




export async function POST(request, {params}) {
    const {id} = await params;
    const body = await request.json();
    const client = await (new Pool({connectionString: process.env.DB_URL, application_name:"NextJS-Server"})).connect();
    try{
        const updateDevicesQuery = `
            UPDATE public.devices 
            SET 
                defaultaddress = $1, 
                lastupdated = NOW() 
            WHERE 
                deviceid = $2;
        `;
        const devicesValues = [
            body.defaultIp,
            id              
        ];
        await client.query(updateDevicesQuery, devicesValues);
        const updateNetworkQuery = `
                UPDATE public.device_network_info 
                SET 
                    publicipv6 = $1, 
                    privateipv6 = $2, 
                    ipv4 = $3 
                WHERE 
                    deviceid = $4;
            `;
        const networkValues = [
                body.publicipv6,    // $1
                body.privateipv6,   // $2
                body.ipv4,          // $3
                id                  // $4
            ];
        await client.query(updateNetworkQuery, networkValues);
        return new Response(JSON.stringify({ message: "Device and network info updated successfully" }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
    }catch(e){
        console.error("Database update failed:", error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
    finally{
        client.release();
    }
}