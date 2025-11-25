'use client';

import { useEffect, useState } from "react";

function CopyTextToClipboard(text, showNotifi){
  navigator.clipboard.writeText(text);
  showNotifi(true);
}

function DeviceCard({deviceName, lastUpdate, pubv6, priv6, ipv4, defaultip, showNotifi}) {
    return (
        <div className="device-card rounded-xl m-3 p-4 shadow-md shadow-gray-600/30 backdrop-brightness-125 w-full lg:min-w-sm hover:scale-105 
            transition duration-300 ease-in-out hover:backdrop-brightness-180">
            <div className="header text-sm flex">
                <div className=" ml-auto mt-auto mb-auto relative flex">
                    <div className="relative w-2 h-2 rounded-full bg-green-600"></div>
                </div>
                <div className="pl-3">{lastUpdate}</div>
            </div>
            <h1 className="font-bold text-xl pb-1">{deviceName}</h1>
            <div className="text-sm text-gray-400 grid grid-cols-[auto_1fr] gap-0.5 gap-x-4 text-end lg:text-start pl-3">
                <div>Public Ipv6 : </div>
                <div className="cursor-copy hover:bg-gray-800 rounded-b-sm" onClick={() => {CopyTextToClipboard(pubv6, showNotifi)}} style={{textDecoration: defaultip== pubv6 ? "underline" : "none"}}>{pubv6}</div>
                <div>Private Ipv6: </div>
                <div className="cursor-copy hover:bg-gray-800 rounded-b-sm" onClick={() => {CopyTextToClipboard(priv6, showNotifi)}}  style={{textDecoration: defaultip== priv6 ? "underline" : "none"}}>{priv6}</div>
                <div>Ipv4 :</div>
                <div className="cursor-copy hover:bg-gray-800 rounded-b-sm" onClick={() => {CopyTextToClipboard(ipv4, showNotifi)}} style={{textDecoration: defaultip== ipv4 ? "underline" : "none"}}>{ipv4}</div>
            </div>
        </div>
    ); 
}


function NotificationBar(){
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-green-700 p-2 rounded-xl ring-1 text-green-100 animate-[slide-from-bottom_3s_ease-in-out]">
      Copied To Clipboard
    </div>
  );
}

function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    if (seconds < 1) return "just now";

    let interval = Math.floor(seconds / 31536000); // 60 * 60 * 24 * 365

    if (interval >= 1) {
        return interval + (interval === 1 ? " year ago" : " years ago");
    }

    interval = Math.floor(seconds / 2592000); // 60 * 60 * 24 * 30
    if (interval >= 1) {
        return interval + (interval === 1 ? " month ago" : " months ago");
    }

    interval = Math.floor(seconds / 86400); // 60 * 60 * 24
    if (interval >= 1) {
        return interval + (interval === 1 ? " day ago" : " days ago");
    }

    interval = Math.floor(seconds / 3600); // 60 * 60
    if (interval >= 1) {
        return interval + (interval === 1 ? " hour ago" : " hours ago");
    }

    interval = Math.floor(seconds / 60);
    if (interval >= 1) {
        return interval + (interval === 1 ? " minute ago" : " minutes ago");
    }

    return Math.floor(seconds) + (Math.floor(seconds) === 1 ? " second ago" : " seconds ago");
}


export default function Home() {
  const [devices, Setdevices] = useState([]);
  const [NotifiVisbility, changenotifiVisbility] = useState(false);

  useEffect(()=>{
    let timerId;
    if(NotifiVisbility){
      timerId = setTimeout(()=>{changenotifiVisbility(false)},3000)
    }

    return ()=>{clearTimeout(timerId)};
  }, [NotifiVisbility,3000]);

  useEffect(()=>{
    fetch("/api/fetch").then(x=> {return x.json()}).then(data=>{
      data.forEach(d=>{
        fetch(`/api/fetch/${d.deviceid}/all`).then(x=> {return x.json()}).then(i=>{
          d.pubv6 = i.publicipv6 ? i.publicipv6 : "N/A";
          d.priv6 = i.privateipv6 ? i.privateipv6 : "N/A";
          d.ipv4 = i.ipv4 ? i.ipv4 : "N/A";
          Setdevices([...devices, d]);
        });
      });
    });
  },[]);

  return (
    <div className="flex min-h-screen items-start bg-zinc-50 font-sans dark:bg-[#121212] p-4 lg:p-10 md:p-5">
      <main className="ml-auto mr-auto mt-5 lg:ml-0 lg:mr-0 lg:mt-0 flex flex-wrap justify-center lg:justify-start">
        {devices.map(x=>{
          return (<DeviceCard key={x.deviceid} deviceName={x.devicename} lastUpdate={timeAgo(x.lastupdated)} pubv6={x.pubv6} priv6={x.priv6} ipv4={x.ipv4} defaultip={x.defaultaddress} showNotifi={changenotifiVisbility}/>);
        })}        
      </main>
      {NotifiVisbility ? <NotificationBar/> : <></>}
    </div>
  );
}
