"use client";
import { useEffect, useState } from "react";

/* ── Auth ─────────────────────────────────────────────────────────────────── */
const TEST_EMAIL    = "abinav.s1@tcs.com";
const TEST_PASSWORD = "Tcs@2026";

/* ── Dashboard Data ───────────────────────────────────────────────────────── */
const sidebarSections = [
  { label: "MAIN",    items: [{ id:"dashboard",label:"Dashboard",icon:"grid"},{ id:"analytics",label:"Usage analytics",icon:"chart"}] },
  { label: "CONTROL", items: [{ id:"control",label:"Machine control",icon:"settings"},{ id:"machines",label:"All machines",icon:"list",badge:"5",badgeTone:"green"}] },
  { label: "MONITOR", items: [{ id:"inventory",label:"Inventory",icon:"box",badge:"2",badgeTone:"red"},{ id:"alerts",label:"Alerts",icon:"bell",badge:"8",badgeTone:"red"}] }
];
const screenMeta = {
  dashboard:  { title:"Dashboard",         subtitle:"Welcome back – all 5 machines online, system healthy" },
  analytics:  { title:"Usage analytics",   subtitle:"Monitor demand, consumption and peak periods across your fleet." },
  control:    { title:"Machine control",   subtitle:"Send commands, trigger workflows and manage connected brewers." },
  machines:   { title:"All machines",      subtitle:"Review machine health, water level and activity from one place." },
  inventory:  { title:"Inventory",         subtitle:"Track ingredients, reorder points and stock levels network-wide." },
  alerts:     { title:"Alerts",            subtitle:"See active warnings and critical incidents that need attention." }
};
const metricCards = [
  { label:"Temperature",      value:"92",  unit:"°C",   chip:"Normal range",      chipTone:"green",  icon:"temp",    tone:"blue"   },
  { label:"Cups brewed today",value:"138", unit:"cups", chip:"+12% vs yesterday", chipTone:"blue",   icon:"cup",     tone:"green"  },
  { label:"Energy usage",     value:"4.2", unit:"kWh",  chip:"−8% vs average",   chipTone:"green",  icon:"bolt",    tone:"amber"  },
  { label:"Active machines",  value:"5",   unit:"/ 5",  chip:"All online",        chipTone:"green",  icon:"machine", tone:"purple" }
];
const weeklyConsumption  = [{label:"Mon",value:58},{label:"Tue",value:64},{label:"Wed",value:68},{label:"Thu",value:84,peak:true},{label:"Fri",value:72},{label:"Sat",value:76},{label:"Sun",value:79}];
const monthlyConsumption = [{label:"W1",value:54},{label:"W2",value:67},{label:"W3",value:73},{label:"W4",value:86,peak:true}];
const aiSuggestions = [
  {title:"Clean machine in 2 days",   description:"Based on brew cycle count pattern",    icon:"spark"},
  {title:"Latte peak: 9–10 AM daily", description:"Recommend pre-heat at 8:50 AM",        icon:"insight"},
  {title:"Milk reorder in 1 day",     description:"Stock at 20%, below 25% threshold",    icon:"warning"}
];
const inventoryRows = [
  {name:"Coffee beans",value:65,tone:"blue", state:"Good"},
  {name:"Milk",        value:20,tone:"red",  state:"Low"},
  {name:"Cups",        value:45,tone:"amber",state:"Medium"}
];
const dashAlertRows = [
  {title:"Leak detected – Office Espresso 01",subtitle:"5 min ago · Moisture sensor trigger", tone:"red"},
  {title:"Low milk – Lobby machine",          subtitle:"15 min ago · Load cell reading",       tone:"amber"},
  {title:"Temp high – Breakroom unit",        subtitle:"30 min ago · NTC thermistor",          tone:"red"}
];

/* ── Analytics Data ───────────────────────────────────────────────────────── */
const analyticsCups = {
  today: {value:138, change:12, dir:"up",  label:"vs yesterday"},
  week:  {value:847, change:8,  dir:"up",  label:"vs last week"},
  month: {value:3240,change:5,  dir:"up",  label:"vs last month"}
};
const hourlyUsage = [
  {hour:"6 AM",cups:12},{hour:"7 AM",cups:28},{hour:"8 AM",cups:45},
  {hour:"9 AM",cups:72,peak:true},{hour:"10 AM",cups:58},{hour:"11 AM",cups:41},
  {hour:"12 PM",cups:35},{hour:"1 PM",cups:38},{hour:"2 PM",cups:44},
  {hour:"3 PM",cups:52,peak:true},{hour:"4 PM",cups:39},{hour:"5 PM",cups:22},{hour:"6 PM",cups:14}
];
const beverageTrends = [
  {name:"Espresso",   count:312,pct:100},
  {name:"Latte",      count:284,pct:91},
  {name:"Cappuccino", count:198,pct:63},
  {name:"Americano",  count:156,pct:50},
  {name:"Flat White", count:97, pct:31}
];
const dailyUsageData = [
  {label:"Apr 3",value:95},{label:"Apr 4",value:112},{label:"Apr 5",value:88},
  {label:"Apr 6",value:76},{label:"Apr 7",value:134,peak:true},{label:"Apr 8",value:118},
  {label:"Apr 9",value:105},{label:"Apr 10",value:142,peak:true},{label:"Apr 11",value:129},
  {label:"Apr 12",value:108},{label:"Apr 13",value:87},{label:"Apr 14",value:93},
  {label:"Apr 15",value:121},{label:"Apr 16",value:138,peak:true}
];
const energyData = [
  {label:"Mon",value:3.8},{label:"Tue",value:4.1},{label:"Wed",value:4.0},
  {label:"Thu",value:4.7,peak:true},{label:"Fri",value:4.2},{label:"Sat",value:4.4},{label:"Sun",value:4.2}
];
const machineRuntime = {activeH:9.2, idleH:5.8, activePct:61};
const refillData = [
  {name:"Coffee Beans",count:4,unit:"refills this week",icon:"cup",     tone:"blue",  detail:"Last: Today, 9 AM"},
  {name:"Milk",         count:7,unit:"refills this week",icon:"bolt",   tone:"red",   detail:"Last: Today, 7 AM"},
  {name:"Water Tank",   count:2,unit:"refills this week",icon:"machine",tone:"green", detail:"Last: Yesterday, 3 PM"}
];
const downtimeData = [
  {machine:"Office Espresso 01",reason:"Descaling cycle",     duration:"22 min",date:"Apr 14",tone:"amber"},
  {machine:"Lobby Machine",     reason:"Leak sensor trigger", duration:"48 min",date:"Apr 12",tone:"red"},
  {machine:"Breakroom Unit",    reason:"Firmware update",     duration:"15 min",date:"Apr 10",tone:"blue"},
  {machine:"Floor 3 Espresso",  reason:"Bean jam",            duration:"31 min",date:"Apr 8", tone:"red"}
];
const userActivityData = {unique:47, sessions:138, avgPerUser:2.9};
const topUsers = [
  {name:"Abinav S",  sessions:14,dept:"Engineering"},
  {name:"Priya K",   sessions:11,dept:"Design"},
  {name:"Ravi M",    sessions:9, dept:"Product"},
  {name:"Sneha T",   sessions:8, dept:"Marketing"},
  {name:"Arjun B",   sessions:7, dept:"Engineering"}
];

/* ── Inventory Data ───────────────────────────────────────────────────────── */
const inventoryGlobalItems = [
  {id:"beans",   name:"Coffee Beans", icon:"cup",     pct:65, qty:"1.95 kg", maxQty:"3.0 kg",  dailyUse:"0.30 kg/day", daysLeft:2.2, tone:"blue",  status:"ok"  },
  {id:"water",   name:"Water",        icon:"droplet", pct:42, qty:"8.4 L",   maxQty:"20 L",    dailyUse:"1.80 L/day",  daysLeft:2.3, tone:"amber", status:"warn"},
  {id:"milk",    name:"Milk",         icon:"bolt",    pct:20, qty:"2.0 L",   maxQty:"10 L",    dailyUse:"0.80 L/day",  daysLeft:0.5, tone:"red",   status:"crit"},
  {id:"sugar",   name:"Sugar",        icon:"spark",   pct:55, qty:"2.75 kg", maxQty:"5.0 kg",  dailyUse:"0.15 kg/day", daysLeft:3.7, tone:"green", status:"ok"  },
  {id:"cups",    name:"Cups",         icon:"cup",     pct:38, qty:"380 pcs", maxQty:"1000 pcs",dailyUse:"45 pcs/day",  daysLeft:1.7, tone:"amber", status:"warn"},
  {id:"stirrers",name:"Stirrers",     icon:"machine", pct:72, qty:"720 pcs", maxQty:"1000 pcs",dailyUse:"30 pcs/day",  daysLeft:4.8, tone:"green", status:"ok"  },
];

const consumptionHistory = [
  {item:"beans",   label:"Coffee Beans",unit:"kg/day", tone:"blue",  data:[0.28,0.31,0.29,0.35,0.32,0.28,0.30]},
  {item:"water",   label:"Water",       unit:"L/day",  tone:"amber", data:[1.70,1.90,1.80,2.10,1.90,1.70,1.80]},
  {item:"milk",    label:"Milk",        unit:"L/day",  tone:"red",   data:[0.75,0.82,0.78,0.91,0.85,0.76,0.80]},
  {item:"sugar",   label:"Sugar",       unit:"kg/day", tone:"green", data:[0.13,0.15,0.14,0.17,0.16,0.14,0.15]},
  {item:"cups",    label:"Cups",        unit:"pcs/day",tone:"amber", data:[42,48,45,58,52,44,46]},
  {item:"stirrers",label:"Stirrers",    unit:"pcs/day",tone:"green", data:[28,32,30,38,34,29,31]},
];

const daysMax = 7;
const refillHistory = [
  {item:"Coffee Beans",icon:"cup",    qty:"2.0 kg",  date:"Apr 14, 9:00 AM", by:"Abinav S",  machine:"All Machines"},
  {item:"Milk",        icon:"bolt",   qty:"10 L",    date:"Apr 16, 7:30 AM", by:"Priya K",   machine:"Lobby Machine"},
  {item:"Water",       icon:"droplet",qty:"20 L",    date:"Apr 15, 2:00 PM", by:"Auto-fill", machine:"All Machines"},
  {item:"Cups",        icon:"cup",    qty:"500 pcs", date:"Apr 13, 11:00 AM",by:"Ravi M",    machine:"Floor 3 Espresso"},
  {item:"Sugar",       icon:"spark",  qty:"3.0 kg",  date:"Apr 10, 3:00 PM", by:"Sneha T",   machine:"All Machines"},
  {item:"Stirrers",    icon:"machine",qty:"400 pcs", date:"Apr 8, 10:00 AM", by:"Arjun B",   machine:"All Machines"},
];

const machineInventories = [
  {id:1,name:"Office Espresso 01",location:"3rd Floor, Wing A",  status:"brewing", rate:"32 cups/day",lastRefill:"Apr 14, 9 AM",
   items:[{name:"Coffee Beans",pct:65,tone:"blue"},{name:"Water",pct:75,tone:"green"},{name:"Milk",pct:20,tone:"red"},{name:"Sugar",pct:55,tone:"blue"},{name:"Cups",pct:38,tone:"amber"},{name:"Stirrers",pct:72,tone:"green"}]},
  {id:2,name:"Lobby Machine",     location:"Ground Floor, Lobby",status:"idle",    rate:"28 cups/day",lastRefill:"Apr 16, 7 AM",
   items:[{name:"Coffee Beans",pct:45,tone:"amber"},{name:"Water",pct:60,tone:"blue"},{name:"Milk",pct:12,tone:"red"},{name:"Sugar",pct:70,tone:"green"},{name:"Cups",pct:55,tone:"blue"},{name:"Stirrers",pct:80,tone:"green"}]},
  {id:3,name:"Breakroom Unit",    location:"2nd Floor, Breakroom",status:"cleaning",rate:"18 cups/day",lastRefill:"Apr 12, 2 PM",
   items:[{name:"Coffee Beans",pct:80,tone:"green"},{name:"Water",pct:35,tone:"amber"},{name:"Milk",pct:60,tone:"blue"},{name:"Sugar",pct:40,tone:"amber"},{name:"Cups",pct:25,tone:"red"},{name:"Stirrers",pct:65,tone:"blue"}]},
  {id:4,name:"Floor 3 Espresso",  location:"3rd Floor, Wing B",  status:"idle",    rate:"22 cups/day",lastRefill:"Apr 11, 10 AM",
   items:[{name:"Coffee Beans",pct:90,tone:"green"},{name:"Water",pct:85,tone:"green"},{name:"Milk",pct:45,tone:"amber"},{name:"Sugar",pct:75,tone:"green"},{name:"Cups",pct:68,tone:"blue"},{name:"Stirrers",pct:90,tone:"green"}]},
  {id:5,name:"Conference Room 2", location:"4th Floor, Conf. Room",status:"offline",rate:"8 cups/day", lastRefill:"Apr 9, 3 PM",
   items:[{name:"Coffee Beans",pct:30,tone:"amber"},{name:"Water",pct:20,tone:"red"},{name:"Milk",pct:50,tone:"blue"},{name:"Sugar",pct:85,tone:"green"},{name:"Cups",pct:78,tone:"green"},{name:"Stirrers",pct:55,tone:"blue"}]},
];

const DAYS_LABELS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

/* ── Machine Control Data ─────────────────────────────────────────────────── */
const INITIAL_MACHINES = [
  {id:1,name:"Office Espresso 01",location:"3rd Floor, Wing A",  status:"brewing", isOn:true, temp:92,locked:false,maintenance:false,cleanDue:true, recipe:{strength:"medium",size:"regular",milk:"normal"}},
  {id:2,name:"Lobby Machine",     location:"Ground Floor, Lobby",status:"idle",    isOn:true, temp:88,locked:false,maintenance:false,cleanDue:false,recipe:{strength:"strong", size:"large",  milk:"extra"}},
  {id:3,name:"Breakroom Unit",    location:"2nd Floor, Breakroom",status:"cleaning",isOn:true, temp:75,locked:false,maintenance:false,cleanDue:false,recipe:{strength:"mild",   size:"small",  milk:"none"}},
  {id:4,name:"Floor 3 Espresso",  location:"3rd Floor, Wing B",  status:"idle",    isOn:true, temp:90,locked:true, maintenance:false,cleanDue:false,recipe:{strength:"medium",size:"regular",milk:"normal"}},
  {id:5,name:"Conference Room 2", location:"4th Floor, Conf. Room",status:"offline",isOn:false,temp:0, locked:false,maintenance:false,cleanDue:false,recipe:{strength:"strong", size:"regular",milk:"normal"}}
];

/* ── Alerts Data ──────────────────────────────────────────────────────────── */
const INITIAL_ALERTS = [
  {id:1, severity:"critical",title:"Low Water Level",       icon:"temp",    machine:"Office Espresso 01",sensor:"Ultrasonic level sensor",  time:"2 min ago",   desc:"Water tank at 15%. Refill needed to continue operation.",                                   resolved:false},
  {id:2, severity:"warning", title:"Low Coffee Beans",      icon:"cup",     machine:"Lobby Machine",      sensor:"Load cell sensor",         time:"8 min ago",   desc:"Bean hopper at 18%, below the 25% reorder threshold.",                                    resolved:false},
  {id:3, severity:"critical",title:"Leakage Detected",      icon:"warning", machine:"Floor 3 Espresso",   sensor:"Moisture sensor",          time:"12 min ago",  desc:"Moisture sensor triggered under unit. Immediate inspection required.",                     resolved:false},
  {id:4, severity:"critical",title:"Overheating",           icon:"temp",    machine:"Breakroom Unit",     sensor:"NTC thermistor",           time:"18 min ago",  desc:"Boiler temperature at 104°C — above 98°C safe limit. Auto-shutdown initiated.",           resolved:false},
  {id:5, severity:"critical",title:"High Current / Power Fault",icon:"bolt",machine:"Conference Room 2",  sensor:"Current sensor",           time:"25 min ago",  desc:"Drawing 14.2A — 42% above normal draw. Possible electrical fault.",                       resolved:true},
  {id:6, severity:"info",    title:"Cleaning Cycle Overdue",icon:"spark",   machine:"Office Espresso 01", sensor:"Brew counter",             time:"1 hr ago",    desc:"Cleaning overdue by 2 days. 486 brews since last clean cycle.",                           resolved:false},
  {id:7, severity:"info",    title:"Descaling Required",    icon:"settings",machine:"Lobby Machine",      sensor:"Flow rate sensor",         time:"2 hrs ago",   desc:"Calcium buildup detected. Descaling recommended to maintain performance.",               resolved:false},
  {id:8, severity:"critical",title:"Machine Offline",       icon:"machine", machine:"Floor 3 Espresso",   sensor:"Network heartbeat",        time:"3 hrs ago",   desc:"Lost connectivity. Last seen 3 hours ago. Check power and network connection.",           resolved:false},
  {id:9, severity:"warning", title:"Brew Failure",          icon:"cup",     machine:"Breakroom Unit",     sensor:"Piezo pressure sensor",    time:"4 hrs ago",   desc:"Brew cycle failed — insufficient pressure (0.8 Bar, min 1.5 Bar required).",             resolved:true},
  {id:10,severity:"warning", title:"Door Open / Unauthorized Access",icon:"warning",machine:"Conference Room 2",sensor:"Reed switch sensor",time:"5 hrs ago",   desc:"Enclosure opened without maintenance mode active. Security alert logged.",               resolved:false}
];

/* ── Icons ────────────────────────────────────────────────────────────────── */
function Icon({ name, size = 18 }) {
  const p = { width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.9,strokeLinecap:"round",strokeLinejoin:"round" };
  switch (name) {
    case "logo":     return <svg {...p}><path d="M7 5h7v7a4 4 0 0 1-4 4h-1a2 2 0 0 1-2-2V5Z"/><path d="M14 7h2a2 2 0 0 1 0 4h-2"/><path d="M7 19h9"/></svg>;
    case "grid":     return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></svg>;
    case "chart":    return <svg {...p}><path d="M5 19V10"/><path d="M12 19V5"/><path d="M19 19v-7"/></svg>;
    case "settings": return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a2 2 0 0 1-4 0v-.2a1 1 0 0 0-.7-.9 1 1 0 0 0-1.1.2l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a2 2 0 0 1 0-4h.2a1 1 0 0 0 .9-.7 1 1 0 0 0-.2-1.1l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.1.2h.1a1 1 0 0 0 .6-.9V4a2 2 0 0 1 4 0v.2a1 1 0 0 0 .7.9 1 1 0 0 0 1.1-.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0-.2 1.1v.1a1 1 0 0 0 .9.6H20a2 2 0 0 1 0 4h-.2a1 1 0 0 0-.9.7Z"/></svg>;
    case "list":     return <svg {...p}><path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/></svg>;
    case "box":      return <svg {...p}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 21v-9"/><path d="m20 7.5-8 4.5-8-4.5"/></svg>;
    case "bell":     return <svg {...p}><path d="M6 9a6 6 0 1 1 12 0c0 5 2 7 2 7H4s2-2 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>;
    case "temp":     return <svg {...p}><path d="M14 14.8V6a2 2 0 1 0-4 0v8.8a4 4 0 1 0 4 0Z"/><path d="M12 11v5"/></svg>;
    case "cup":      return <svg {...p}><path d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z"/><path d="M16 9h2a2 2 0 0 1 0 4h-2"/><path d="M8 20h6"/></svg>;
    case "bolt":     return <svg {...p}><path d="m13 2-6 10h4l-1 10 7-11h-4V2Z"/></svg>;
    case "machine":  return <svg {...p}><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 8h6"/><path d="M12 11v5"/><path d="M9 17h6"/></svg>;
    case "spark":    return <svg {...p}><path d="m12 3 1.6 4.2L18 9l-4.4 1.8L12 15l-1.6-4.2L6 9l4.4-1.8L12 3Z"/></svg>;
    case "insight":  return <svg {...p}><circle cx="12" cy="12" r="7"/><path d="m10 13 2-2 2 2"/><path d="M12 11V8"/></svg>;
    case "warning":  return <svg {...p}><path d="M12 4 4 19h16L12 4Z"/><path d="M12 10v4"/><path d="M12 17h.01"/></svg>;
    case "menu":     return <svg {...p}><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>;
    case "logout":   return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "eye":      return <svg {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "eye-off":  return <svg {...p}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
    case "play":     return <svg {...p}><polygon points="5 3 19 12 5 21 5 3"/></svg>;
    case "pause":    return <svg {...p}><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>;
    case "stop":     return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2"/></svg>;
    case "lock":     return <svg {...p}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
    case "unlock":   return <svg {...p}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>;
    case "refresh":  return <svg {...p}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;
    case "droplet":  return <svg {...p}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>;
    case "tool":     return <svg {...p}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>;
    case "zap-off":  return <svg {...p}><polyline points="12.41 6.75 13 2 10.57 4.92"/><polyline points="18.57 12.91 21 10 15.66 10"/><line x1="8" y1="8" x2="2" y2="14"/><line x1="15" y1="15" x2="9" y2="21"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
    case "check":    return <svg {...p}><polyline points="20 6 9 17 4 12"/></svg>;
    case "clock":    return <svg {...p}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
    case "filter":   return <svg {...p}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>;
    default: return null;
  }
}

/* ── Login ────────────────────────────────────────────────────────────────── */
function LoginScreen({ onLogin }) {
  const [email,setEmail]   = useState("");
  const [pwd,setPwd]       = useState("");
  const [error,setError]   = useState("");
  const [loading,setLoading] = useState(false);
  const [showPwd,setShowPwd] = useState(false);

  const fillTest = () => { setEmail(TEST_EMAIL); setPwd(TEST_PASSWORD); setError(""); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email||!pwd) { setError("Please enter your email and password."); return; }
    setLoading(true); setError("");
    setTimeout(() => {
      if (email.trim()===TEST_EMAIL && pwd===TEST_PASSWORD) {
        onLogin({name:"Abinav S",email:email.trim()});
      } else {
        setError("Invalid credentials. Click \"Use test credentials\" to sign in.");
        setLoading(false);
      }
    }, 900);
  };

  return (
    <div className="login-shell">
      <div className="login-blob login-blob--1" aria-hidden="true"/>
      <div className="login-blob login-blob--2" aria-hidden="true"/>
      <div className="login-blob login-blob--3" aria-hidden="true"/>
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo__icon"><Icon name="logo" size={22}/></div>
          <span className="login-logo__text">IntelliBrew</span>
        </div>
        <h1 className="login-title">Welcome back</h1>
        <p className="login-subtitle">Sign in to your IoT dashboard</p>
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="md-field">
            <input type="email" id="le" className="md-field__input" placeholder=" " value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
            <label className="md-field__label" htmlFor="le">Email address</label>
          </div>
          <div className="md-field">
            <input type={showPwd?"text":"password"} id="lp" className="md-field__input" placeholder=" " value={pwd} onChange={e=>setPwd(e.target.value)} autoComplete="current-password"/>
            <label className="md-field__label" htmlFor="lp">Password</label>
            <button type="button" className="md-field__toggle" onClick={()=>setShowPwd(!showPwd)} aria-label="Toggle password">
              <Icon name={showPwd?"eye-off":"eye"} size={15}/>
            </button>
          </div>
          {error && <div className="login-error" role="alert">{error}</div>}
          <button type="button" className="login-test-btn" onClick={fillTest}>Use test credentials</button>
          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading && <span className="login-spinner" aria-hidden="true"/>}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="login-hint"><strong>Test account:</strong> {TEST_EMAIL}</p>
      </div>
    </div>
  );
}

/* ── Dashboard ────────────────────────────────────────────────────────────── */
function CoffeeVisual() {
  return (
    <div className="machine-preview">
      <div className="machine-preview__orb"/>
      <div className="machine-preview__cup"><span className="machine-preview__coffee"/></div>
      <div className="machine-preview__shadow"/>
    </div>
  );
}

function MetricCard({ item, index }) {
  return (
    <article className="metric-card reveal" style={{"--delay":`${index*70}ms`}}>
      <div className={`metric-card__icon metric-card__icon--${item.tone}`}><Icon name={item.icon}/></div>
      <p className="metric-card__label">{item.label}</p>
      <div className="metric-card__value"><strong>{item.value}</strong><span>{item.unit}</span></div>
      <div className={`chip chip--${item.chipTone}`}>{item.chip}</div>
    </article>
  );
}

function DashboardContent({ range, setRange }) {
  const chartData = range==="weekly" ? weeklyConsumption : monthlyConsumption;
  const maxVal    = Math.max(...chartData.map(d=>d.value));
  return (
    <div className="page-stack">
      <section className="status-banner" style={{"--delay":"40ms"}}>
        <span className="status-banner__dot"/>
        <strong>Normal operation — all 5 machines online, system healthy</strong>
      </section>
      <section className="metrics-grid">
        {metricCards.map((item,i) => <MetricCard item={item} index={i} key={item.label}/>)}
      </section>
      <section className="dashboard-grid dashboard-grid--top">
        <article className="panel-card" style={{"--delay":"120ms"}}>
          <div className="panel-card__header"><h3>Live machine status</h3><div className="chip chip--blue">Brewing</div></div>
          <div className="machine-info">
            <CoffeeVisual/>
            <div>
              <div className="machine-title">Office Espresso 01</div>
              <div className="info-row"><span>Status</span>     <div className="chip chip--blue">Brewing</div></div>
              <div className="info-row"><span>Water level</span><strong>75%</strong></div>
              <div className="info-row"><span>Pressure</span>   <strong>2.4 Bar</strong></div>
              <div className="info-row"><span>Last brew</span>  <strong>10:15 AM</strong></div>
            </div>
          </div>
          <div className="sensor-box">
            <div className="sensor-box__head"><span>Water level — 75%</span><span>Ultrasonic level sensor</span></div>
            <div className="sensor-box__track"><div className="sensor-box__fill"/></div>
            <p>Sensors: NTC thermistor · Hall-effect flow meter · Piezo transducer</p>
          </div>
        </article>
        <article className="panel-card" style={{"--delay":"180ms"}}>
          <div className="panel-card__header">
            <h3>Consumption</h3>
            <div className="toggle-tabs">
              <button className={range==="weekly" ?"is-active":""} onClick={()=>setRange("weekly")}>Weekly</button>
              <button className={range==="monthly"?"is-active":""} onClick={()=>setRange("monthly")}>Monthly</button>
            </div>
          </div>
          <div className="consumption-chart" style={{gridTemplateColumns:`repeat(${chartData.length},minmax(0,1fr))`}}>
            {chartData.map((item,i) => (
              <div className="consumption-chart__item" key={item.label}>
                <div className={`consumption-chart__bar${item.peak?" is-peak":""}`} style={{"--bar-height":`${(item.value/maxVal)*100}%`,"--delay":`${220+i*55}ms`}}/>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <div><span className="chart-legend__swatch chart-legend__swatch--light"/>Cups brewed</div>
            <div><span className="chart-legend__swatch chart-legend__swatch--strong"/>Peak day</div>
          </div>
        </article>
      </section>
      <section className="panel-card panel-card--compact" style={{"--delay":"220ms"}}>
        <div className="ai-header">AI INTELLIGENCE — SMART SUGGESTIONS</div>
        <div className="ai-grid">
          {aiSuggestions.map((item,i) => (
            <article className="ai-item" key={item.title} style={{"--delay":`${260+i*55}ms`}}>
              <div className="ai-item__icon"><Icon name={item.icon}/></div>
              <div><strong>{item.title}</strong><span>{item.description}</span></div>
            </article>
          ))}
        </div>
      </section>
      <section className="dashboard-grid dashboard-grid--bottom">
        <article className="panel-card" style={{"--delay":"280ms"}}>
          <div className="panel-card__header"><h3>Inventory levels</h3></div>
          <div className="inventory-list">
            {inventoryRows.map((item,i) => (
              <div className="inventory-row" key={item.name}>
                <div className="inventory-row__top">
                  <span>{item.name}</span>
                  <div className="inventory-row__right">
                    <strong className={`text-${item.tone}`}>{item.value}%</strong>
                    <div className={`chip chip--${item.tone==="red"?"red":item.tone==="amber"?"amber":"green"}`}>{item.state}</div>
                  </div>
                </div>
                <div className="inventory-row__track">
                  <div className={`inventory-row__fill inventory-row__fill--${item.tone}`} style={{"--meter-width":`${item.value}%`,"--delay":`${340+i*65}ms`}}/>
                </div>
              </div>
            ))}
          </div>
          <p className="panel-note">Data source: Load cells + RFID pod tags</p>
        </article>
        <article className="panel-card" style={{"--delay":"340ms"}}>
          <div className="panel-card__header"><h3>Recent alerts</h3></div>
          <div className="alerts-list">
            {dashAlertRows.map((item,i) => (
              <article className={`alert-row alert-row--${item.tone}`} key={item.title} style={{"--delay":`${380+i*65}ms`}}>
                <span className={`alert-row__dot alert-row__dot--${item.tone}`}/>
                <div><strong>{item.title}</strong><span>{item.subtitle}</span></div>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

/* ── Analytics ────────────────────────────────────────────────────────────── */
function AnalyticsContent() {
  const hMax = Math.max(...hourlyUsage.map(d=>d.cups));
  const dMax = Math.max(...dailyUsageData.map(d=>d.value));
  const eMax = Math.max(...energyData.map(d=>d.value));
  const periods = [
    {key:"today",label:"Today",     ...analyticsCups.today},
    {key:"week", label:"This Week", ...analyticsCups.week},
    {key:"month",label:"This Month",...analyticsCups.month}
  ];
  return (
    <div className="page-stack">
      {/* KPI: Cups Brewed */}
      <section className="panel-card" style={{"--delay":"60ms"}}>
        <div className="section-label">Cups Brewed</div>
        <div className="analytics-kpi-grid">
          {periods.map((p,i) => (
            <div className="kpi-card reveal" key={p.key} style={{"--delay":`${80+i*60}ms`}}>
              <div className="kpi-card__period">{p.label}</div>
              <div className="kpi-card__value">{p.value.toLocaleString()}</div>
              <div className="kpi-card__row">
                <span className={`kpi-change kpi-change--${p.dir}`}>{p.dir==="up"?"↑":"↓"} {p.change}%</span>
                <span className="kpi-card__sub">{p.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Peak Usage + Beverage Trends */}
      <section className="dashboard-grid dashboard-grid--top">
        <article className="panel-card" style={{"--delay":"140ms"}}>
          <div className="panel-card__header"><h3>Peak Usage Time</h3></div>
          <div className="hourly-chart-wrap">
            <div className="hourly-chart" style={{gridTemplateColumns:`repeat(${hourlyUsage.length},minmax(0,1fr))`}}>
              {hourlyUsage.map((item,i) => (
                <div className="hourly-chart__item" key={item.hour}>
                  <div className={`hourly-chart__bar${item.peak?" is-peak":""}`} style={{"--bar-height":`${(item.cups/hMax)*100}%`,"--delay":`${160+i*35}ms`}}/>
                  <span>{item.hour}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="peak-info">
            <span className="peak-badge">9–10 AM · Peak (72 cups)</span>
            <span className="peak-badge">3–4 PM · 2nd Peak (52 cups)</span>
          </div>
        </article>
        <article className="panel-card" style={{"--delay":"200ms"}}>
          <div className="panel-card__header"><h3>Beverage Trends</h3><div className="chip chip--purple">This Month</div></div>
          <div className="beverage-list">
            {beverageTrends.map((item,i) => (
              <div className="beverage-item" key={item.name}>
                <span className="beverage-item__name">{item.name}</span>
                <div className="beverage-bar-track">
                  <div className={`beverage-bar-fill beverage-bar-fill--${i}`} style={{"--delay":`${220+i*60}ms`,width:`${item.pct}%`}}/>
                </div>
                <span className="beverage-item__count">{item.count}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Daily Usage Graph */}
      <article className="panel-card" style={{"--delay":"260ms"}}>
        <div className="panel-card__header"><h3>Daily Usage — Last 14 Days</h3><div className="chip chip--blue">Cups served</div></div>
        <div className="daily-chart-wrap">
          <div className="daily-chart" style={{gridTemplateColumns:`repeat(${dailyUsageData.length},minmax(0,1fr))`}}>
            {dailyUsageData.map((item,i) => (
              <div className="daily-chart__item" key={item.label}>
                <div className={`daily-chart__bar${item.peak?" is-peak":""}`} style={{"--bar-height":`${(item.value/dMax)*100}%`,"--delay":`${280+i*30}ms`}}/>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-legend">
          <div><span className="chart-legend__swatch chart-legend__swatch--light"/>Daily cups</div>
          <div><span className="chart-legend__swatch chart-legend__swatch--strong"/>Peak days</div>
        </div>
      </article>

      {/* Energy + Runtime */}
      <section className="dashboard-grid dashboard-grid--top">
        <article className="panel-card" style={{"--delay":"320ms"}}>
          <div className="panel-card__header"><h3>Energy Consumption</h3></div>
          <div className="energy-chart" style={{gridTemplateColumns:`repeat(${energyData.length},minmax(0,1fr))`}}>
            {energyData.map((item,i) => (
              <div className="energy-chart__item" key={item.label}>
                <div className={`energy-chart__bar${item.peak?" is-peak":""}`} style={{"--bar-height":`${(item.value/eMax)*100}%`,"--delay":`${340+i*50}ms`}}/>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="energy-total">
            <strong>29.4</strong>
            <span>kWh this week</span>
          </div>
        </article>
        <article className="panel-card" style={{"--delay":"380ms"}}>
          <div className="panel-card__header"><h3>Machine Runtime</h3><div className="chip chip--green">Today</div></div>
          <p style={{margin:"0 0 0.5rem",fontSize:"0.8rem",color:"var(--md-on-surface-variant)"}}>Active vs idle hours (avg across 5 machines)</p>
          <div className="runtime-segment">
            <div className="runtime-fill" style={{width:`${machineRuntime.activePct}%`}}/>
          </div>
          <div className="runtime-legend">
            <div className="runtime-legend-item">
              <span className="runtime-dot runtime-dot--active"/>
              <div><strong>{machineRuntime.activeH}h</strong>Active</div>
            </div>
            <div className="runtime-legend-item">
              <span className="runtime-dot runtime-dot--idle"/>
              <div><strong>{machineRuntime.idleH}h</strong>Idle</div>
            </div>
          </div>
          <div className="chart-legend" style={{marginTop:"0.85rem"}}>
            <div><span className="chart-legend__swatch chart-legend__swatch--strong"/>Active ({machineRuntime.activePct}%)</div>
            <div><span className="chart-legend__swatch" style={{background:"var(--md-outline-variant)"}}/>Idle ({100-machineRuntime.activePct}%)</div>
          </div>
        </article>
      </section>

      {/* Refill Frequency */}
      <article className="panel-card" style={{"--delay":"420ms"}}>
        <div className="panel-card__header"><h3>Refill Frequency</h3><div className="chip chip--blue">This Week</div></div>
        <div className="refill-grid">
          {refillData.map((item,i) => (
            <div className="refill-card reveal" key={item.name} style={{"--delay":`${440+i*60}ms`}}>
              <div className={`refill-card__icon metric-card__icon--${item.tone}`}><Icon name={item.icon}/></div>
              <div className="refill-card__count">{item.count}×</div>
              <div className="refill-card__name">{item.name}</div>
              <div className="refill-card__unit">{item.unit}</div>
              <div className="refill-card__detail">{item.detail}</div>
            </div>
          ))}
        </div>
      </article>

      {/* Downtime + User Activity */}
      <section className="dashboard-grid dashboard-grid--bottom">
        <article className="panel-card" style={{"--delay":"480ms"}}>
          <div className="panel-card__header"><h3>Downtime Analysis</h3><div className="chip chip--amber">{downtimeData.length} incidents</div></div>
          <div className="downtime-list">
            {downtimeData.map((item,i) => (
              <div className={`downtime-item downtime-item--${item.tone}`} key={i}>
                <span className={`downtime-item__dot downtime-item__dot--${item.tone}`}/>
                <div className="downtime-item__body">
                  <strong>{item.machine}</strong>
                  <span>{item.reason}</span>
                </div>
                <div className="downtime-item__meta">
                  <strong>{item.duration}</strong>
                  <span>{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className="panel-card" style={{"--delay":"520ms"}}>
          <div className="panel-card__header"><h3>User Activity</h3><div className="chip chip--blue">Today</div></div>
          <div className="user-stats-row">
            <div className="user-stat-card"><strong>{userActivityData.unique}</strong><span>Unique users</span></div>
            <div className="user-stat-card"><strong>{userActivityData.sessions}</strong><span>Total sessions</span></div>
            <div className="user-stat-card"><strong>{userActivityData.avgPerUser}</strong><span>Avg per user</span></div>
          </div>
          <div className="section-label" style={{marginBottom:"0.5rem"}}>Top Users</div>
          <div className="user-table">
            {topUsers.map((u,i) => (
              <div className="user-row" key={u.name}>
                <span className="user-row__rank">#{i+1}</span>
                <span className="user-row__avatar">{u.name.split(" ").map(w=>w[0]).join("")}</span>
                <div className="user-row__info">
                  <div className="user-row__name">{u.name}</div>
                  <div className="user-row__dept">{u.dept}</div>
                </div>
                <span className="user-row__sessions">{u.sessions} brews</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

/* ── Machine Control ──────────────────────────────────────────────────────── */
function MachineControlContent() {
  const [machines, setMachines] = useState(INITIAL_MACHINES);

  const update = (id, patch) =>
    setMachines(prev => prev.map(m => m.id===id ? {...m,...patch} : m));

  const updateRecipe = (id, key, val) =>
    setMachines(prev => prev.map(m => m.id===id ? {...m, recipe:{...m.recipe,[key]:val}} : m));

  const statusLabel = (m) => {
    if (!m.isOn)           return "offline";
    if (m.locked)          return "locked";
    return m.status;
  };

  const statusText = {brewing:"Brewing",idle:"Idle",cleaning:"Cleaning",offline:"Offline",locked:"Locked",error:"Error"};

  const handlePower = (m) => {
    if (m.isOn) update(m.id,{isOn:false,status:"offline",temp:0});
    else        update(m.id,{isOn:true, status:"idle",   temp:88});
  };

  const handleBrew = (m) => {
    if (!m.isOn||m.locked||m.status==="offline") return;
    update(m.id,{status:m.status==="brewing"?"idle":"brewing"});
  };

  const handleClean = (m) => {
    if (!m.isOn||m.locked) return;
    update(m.id,{status:"cleaning"});
  };

  const handleReset = (m) => {
    if (!m.isOn) return;
    update(m.id,{status:"idle",temp:85});
  };

  const handleEmergencyAll = () =>
    setMachines(prev => prev.map(m => ({...m,isOn:false,status:"offline",temp:0})));

  return (
    <div className="page-stack">
      {/* Machine cards */}
      <div className="machines-grid">
        {machines.map((m,i) => {
          const s = statusLabel(m);
          const offline = !m.isOn || m.status==="offline";
          return (
            <div className={`machine-ctrl-card${offline?" is-offline":""}`} key={m.id} style={{"--delay":`${i*80}ms`}}>
              {/* Header */}
              <div className="machine-ctrl-header">
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.location}</p>
                </div>
                <div className={`mstatus mstatus--${s}`}>
                  <span className="mstatus__dot"/>{statusText[s]||s}
                </div>
              </div>

              {/* Real-time status */}
              <div className="temp-display">
                <div>
                  <div className="temp-display__value">{m.isOn ? `${m.temp}°C` : "—"}</div>
                  <div className="temp-display__label">Boiler temp</div>
                </div>
                <div className="temp-display__controls">
                  <button className="temp-btn" onClick={()=>update(m.id,{temp:Math.max(0,m.temp-1)})} disabled={offline} aria-label="Decrease temp">−</button>
                  <button className="temp-btn" onClick={()=>update(m.id,{temp:Math.min(105,m.temp+1)})} disabled={offline} aria-label="Increase temp">+</button>
                </div>
              </div>

              {/* Primary actions */}
              <div>
                <div className="ctrl-section-label">Controls</div>
                <div className="ctrl-actions">
                  <button className={`ctrl-btn ctrl-btn--${m.isOn?"danger":"success"}`} onClick={()=>handlePower(m)}>
                    <Icon name={m.isOn?"stop":"play"} size={15}/>
                    {m.isOn?"Turn Off":"Turn On"}
                  </button>
                  <button className="ctrl-btn ctrl-btn--primary" onClick={()=>handleBrew(m)} disabled={offline||m.locked}>
                    <Icon name={m.status==="brewing"?"pause":"play"} size={15}/>
                    {m.status==="brewing"?"Pause Brew":"Start Brew"}
                  </button>
                  <button className="ctrl-btn ctrl-btn--warning" onClick={()=>handleClean(m)} disabled={offline||m.locked}>
                    <Icon name="droplet" size={15}/>
                    Clean Cycle
                  </button>
                  <button className="ctrl-btn ctrl-btn--neutral" onClick={()=>update(m.id,{locked:!m.locked})} disabled={!m.isOn}>
                    <Icon name={m.locked?"unlock":"lock"} size={15}/>
                    {m.locked?"Unlock":"Lock"}
                  </button>
                  <button className="ctrl-btn ctrl-btn--neutral" onClick={()=>handleReset(m)} disabled={offline}>
                    <Icon name="refresh" size={15}/>
                    Reset
                  </button>
                  <button className="ctrl-btn ctrl-btn--neutral" onClick={()=>update(m.id,{maintenance:!m.maintenance})} disabled={!m.isOn}>
                    <Icon name="tool" size={15}/>
                    {m.maintenance?"Exit Maint.":"Maint. Mode"}
                  </button>
                </div>
              </div>

              {/* Recipe Settings */}
              <div className="recipe-section">
                <div className="ctrl-section-label">Recipe Settings</div>
                <div style={{display:"grid",gap:"0.45rem"}}>
                  <div>
                    <div style={{fontSize:"0.68rem",color:"var(--md-on-surface-variant)",marginBottom:"0.3rem",fontWeight:600}}>STRENGTH</div>
                    <div className="recipe-chips">
                      {["mild","medium","strong"].map(v=>(
                        <button key={v} className={`recipe-chip${m.recipe.strength===v?" is-active":""}`}
                          onClick={()=>updateRecipe(m.id,"strength",v)} disabled={offline||m.locked}>
                          {v.charAt(0).toUpperCase()+v.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{fontSize:"0.68rem",color:"var(--md-on-surface-variant)",marginBottom:"0.3rem",fontWeight:600}}>CUP SIZE</div>
                    <div className="recipe-chips">
                      {["small","regular","large"].map(v=>(
                        <button key={v} className={`recipe-chip${m.recipe.size===v?" is-active":""}`}
                          onClick={()=>updateRecipe(m.id,"size",v)} disabled={offline||m.locked}>
                          {v.charAt(0).toUpperCase()+v.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{fontSize:"0.68rem",color:"var(--md-on-surface-variant)",marginBottom:"0.3rem",fontWeight:600}}>MILK</div>
                    <div className="recipe-chips">
                      {["none","normal","extra"].map(v=>(
                        <button key={v} className={`recipe-chip${m.recipe.milk===v?" is-active":""}`}
                          onClick={()=>updateRecipe(m.id,"milk",v)} disabled={offline||m.locked}>
                          {v.charAt(0).toUpperCase()+v.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Emergency Actions */}
      <div className="emergency-strip reveal" style={{"--delay":"500ms"}}>
        <div className="emergency-strip__text">
          <strong>Emergency Safety Actions</strong>
          <p>Shut down all machines immediately or trigger system-wide reset on fault detection.</p>
        </div>
        <div className="emergency-actions">
          <button className="emergency-btn emergency-btn--shutdown" onClick={handleEmergencyAll}>
            <Icon name="zap-off" size={14}/> Emergency Shutdown All
          </button>
          <button className="emergency-btn emergency-btn--reset" onClick={()=>setMachines(INITIAL_MACHINES)}>
            <Icon name="refresh" size={14}/> Restore Defaults
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Alerts Page ──────────────────────────────────────────────────────────── */
const FILTERS = [
  {id:"all",      label:"All"},
  {id:"critical", label:"Critical",  cls:"fc-crit"},
  {id:"warning",  label:"Warning",   cls:"fc-warn"},
  {id:"info",     label:"Info",      cls:"fc-info"},
  {id:"resolved", label:"Resolved",  cls:"fc-done"}
];

function AlertsPageContent() {
  const [alerts,   setAlerts]   = useState(INITIAL_ALERTS);
  const [filter,   setFilter]   = useState("all");

  const resolve = (id) =>
    setAlerts(prev => prev.map(a => a.id===id ? {...a,resolved:true} : a));

  const filtered = alerts.filter(a => {
    if (filter==="all")      return true;
    if (filter==="resolved") return a.resolved;
    return a.severity===filter && !a.resolved;
  });

  const iconTone = (a) => {
    if (a.resolved)          return "resolved";
    return a.severity;
  };

  return (
    <div className="page-stack">
      <article className="panel-card" style={{"--delay":"60ms"}}>
        <div className="alerts-toolbar">
          {FILTERS.map(f => (
            <button key={f.id} className={`filter-chip${filter===f.id?" is-active":""}${f.cls?" "+f.cls:""}`} onClick={()=>setFilter(f.id)}>
              {f.id==="all"     && <Icon name="filter"  size={12}/>}
              {f.id==="critical"&& <Icon name="warning" size={12}/>}
              {f.id==="warning" && <Icon name="warning" size={12}/>}
              {f.id==="info"    && <Icon name="insight" size={12}/>}
              {f.id==="resolved"&& <Icon name="check"   size={12}/>}
              {f.label}
            </button>
          ))}
          <span className="alerts-count">{filtered.length} alert{filtered.length!==1?"s":""}</span>
        </div>

        <div className="alert-full-list">
          {filtered.map((a,i) => (
            <div key={a.id} className={`alert-full-item alert-full-item--${a.resolved?"resolved":a.severity}`} style={{"--delay":`${80+i*50}ms`}}>
              <div className={`alert-full-icon alert-full-icon--${iconTone(a)}`}>
                <Icon name={a.icon} size={16}/>
              </div>
              <div className="alert-full-body">
                <div className="alert-full-title">
                  {a.title}
                  <span className={`severity-badge severity-badge--${a.resolved?"resolved":a.severity}`}>
                    {a.resolved?"Resolved":a.severity}
                  </span>
                </div>
                <div className="alert-full-desc">{a.desc}</div>
                <div className="alert-full-meta">
                  <span className="alert-meta-tag"><Icon name="machine" size={11}/>{a.machine}</span>
                  <span className="alert-meta-tag"><Icon name="tool"    size={11}/>{a.sensor}</span>
                  <span className="alert-meta-tag"><Icon name="clock"   size={11}/>{a.time}</span>
                </div>
              </div>
              <div className="alert-full-actions">
                {a.resolved
                  ? <span className="aalert-btn aalert-btn--done"><Icon name="check" size={12}/> Resolved</span>
                  : <button className="aalert-btn aalert-btn--resolve" onClick={()=>resolve(a.id)}><Icon name="check" size={12}/> Resolve</button>
                }
                <button className="aalert-btn aalert-btn--view">View details</button>
              </div>
            </div>
          ))}
          {filtered.length===0 && (
            <div style={{padding:"2rem",textAlign:"center",color:"var(--md-on-surface-variant)",fontSize:"0.88rem"}}>
              No alerts match this filter.
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

/* ── Inventory ────────────────────────────────────────────────────────────── */
function InventoryContent() {
  const daysColor = (d) => d < 1 ? "red" : d < 2 ? "amber" : "green";
  const maxDays   = Math.max(...inventoryGlobalItems.map(i => i.daysLeft));

  const refillNeeded = inventoryGlobalItems.filter(i => i.status !== "ok");
  const allOk        = refillNeeded.length === 0;

  return (
    <div className="page-stack">
      {/* Level Cards */}
      <article className="panel-card" style={{"--delay":"60ms"}}>
        <div className="panel-card__header"><h3>Inventory Levels</h3><div className={`chip chip--${allOk?"green":"red"}`}>{allOk?"All Stocked":`${refillNeeded.length} Need Refill`}</div></div>
        <div className="inv-level-grid">
          {inventoryGlobalItems.map((item, i) => (
            <div key={item.id} className={`inv-level-card${item.status==="crit"?" is-critical":item.status==="warn"?" is-warning":""}`} style={{"--delay":`${80+i*55}ms`,"--meter-width":`${item.pct}%`}}>
              <div className="inv-card-top">
                <div>
                  <div className={`inv-card-icon metric-card__icon--${item.tone}`}><Icon name={item.icon} size={15}/></div>
                  <div className="inv-card-name">{item.name}</div>
                </div>
                <div>
                  <div className="inv-card-pct">{item.pct}%</div>
                  <div style={{textAlign:"right"}}>
                    {item.status==="crit" && <span className="critical-badge">Critical</span>}
                    {item.status==="warn" && <span className="warn-badge">Low</span>}
                    {item.status==="ok"   && <span className={`chip chip--green`} style={{fontSize:"0.62rem"}}>OK</span>}
                  </div>
                </div>
              </div>
              <div className="inv-bar-track">
                <div className={`inv-bar-fill inv-bar-fill--${item.tone}`} style={{width:`${item.pct}%`,"--delay":`${100+i*55}ms`}}/>
              </div>
              <div className="inv-card-meta">
                <span className="inv-card-qty">{item.qty} / {item.maxQty}</span>
                <span className={`inv-card-days inv-card-days--${daysColor(item.daysLeft)}`}>
                  {item.daysLeft < 1 ? `${(item.daysLeft*24).toFixed(0)}h left` : `${item.daysLeft.toFixed(1)}d left`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Refill Status */}
      <article className="panel-card" style={{"--delay":"160ms"}}>
        <div className="panel-card__header"><h3>Refill Status</h3></div>
        <div className="refill-status-grid">
          {inventoryGlobalItems.map((item, i) => {
            const s = item.status;
            return (
              <div key={item.id} className={`refill-status-item refill-status-item--${s==="crit"?"crit":s==="warn"?"warn":"ok"}`}>
                <div className={`refill-status-item__icon refill-status-item__icon--${s==="crit"?"crit":s==="warn"?"warn":"ok"}`}>
                  <Icon name={item.icon} size={14}/>
                </div>
                <div className="refill-status-item__body">
                  <strong>{item.name}</strong>
                  <span>{s==="crit"?"Refill now!":s==="warn"?"Refill soon":"Sufficient stock"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* Consumption Rate */}
      <article className="panel-card" style={{"--delay":"220ms"}}>
        <div className="panel-card__header"><h3>Consumption Rate</h3><div className="chip chip--blue">Last 7 Days</div></div>
        <div className="consumption-rate-grid">
          {consumptionHistory.map((ch, i) => {
            const mx = Math.max(...ch.data);
            const avg = (ch.data.reduce((a,b)=>a+b,0)/ch.data.length).toFixed(2);
            return (
              <div className="consumption-item" key={ch.item}>
                <div className="consumption-item__header">
                  <span className="consumption-item__name">{ch.label}</span>
                  <span className="consumption-item__rate">{avg} {ch.unit}</span>
                </div>
                <div className="mini-bar-chart">
                  {ch.data.map((v, di) => (
                    <div key={di} className={`mini-bar mini-bar--${ch.tone}`} style={{height:`${(v/mx)*100}%`}}/>
                  ))}
                </div>
                <div className="mini-chart-days">
                  {DAYS_LABELS.map(d => <span key={d}>{d[0]}</span>)}
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* Estimated Days Remaining */}
      <article className="panel-card" style={{"--delay":"280ms"}}>
        <div className="panel-card__header"><h3>Estimated Days Remaining</h3><div className="chip chip--amber">At Current Usage</div></div>
        <div className="days-remaining-list">
          {inventoryGlobalItems.map((item, i) => {
            const dc = daysColor(item.daysLeft);
            const barPct = Math.min((item.daysLeft / daysMax) * 100, 100);
            return (
              <div className="days-row" key={item.id}>
                <span className="days-row__name">{item.name}</span>
                <div className="days-bar-track">
                  <div className={`days-bar-fill inv-bar-fill--${dc==="green"?"green":dc==="amber"?"amber":"red"}`}
                    style={{width:`${barPct}%`,"--delay":`${300+i*50}ms`}}/>
                </div>
                <span className={`days-row__value inv-card-days--${dc}`}>
                  {item.daysLeft < 1 ? `${(item.daysLeft*24).toFixed(0)}h` : `${item.daysLeft.toFixed(1)}d`}
                </span>
              </div>
            );
          })}
        </div>
        <p className="panel-note" style={{marginTop:"0.75rem"}}>Predictions based on 7-day rolling average consumption</p>
      </article>

      {/* Refill History */}
      <article className="panel-card" style={{"--delay":"340ms"}}>
        <div className="panel-card__header"><h3>Refill History</h3></div>
        <div className="refill-history-list">
          <div className="refill-history-header">
            <span>Item</span><span>Quantity</span><span>Date &amp; Time</span><span>By / Machine</span>
          </div>
          {refillHistory.map((r, i) => (
            <div className="refill-history-row reveal" key={i} style={{"--delay":`${360+i*45}ms`}}>
              <span className="refill-history-row__item"><Icon name={r.icon} size={13}/>{r.item}</span>
              <span className="refill-history-row__qty">{r.qty}</span>
              <span className="refill-history-row__date">{r.date}</span>
              <span className="refill-history-row__by">{r.by} · {r.machine}</span>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

/* ── All Machines ─────────────────────────────────────────────────────────── */
const STATUS_LABELS = {brewing:"Brewing",idle:"Idle",cleaning:"Cleaning",offline:"Offline"};

function AllMachinesContent() {
  const criticalCount = (items) => items.filter(i => i.tone==="red").length;
  const warnCount     = (items) => items.filter(i => i.tone==="amber").length;

  return (
    <div className="page-stack">
      {/* Summary KPI row */}
      <section className="panel-card" style={{"--delay":"40ms"}}>
        <div className="section-label">Fleet Overview</div>
        <div className="analytics-kpi-grid">
          <div className="kpi-card">
            <div className="kpi-card__period">Total Machines</div>
            <div className="kpi-card__value">5</div>
            <div className="kpi-card__row"><span className="kpi-change kpi-change--up">4 Online</span></div>
          </div>
          <div className="kpi-card">
            <div className="kpi-card__period">Critical Alerts</div>
            <div className="kpi-card__value" style={{color:"var(--md-error)"}}>
              {machineInventories.reduce((acc,m)=>acc+criticalCount(m.items),0)}
            </div>
            <div className="kpi-card__row"><span className="kpi-change kpi-change--down">items need refill</span></div>
          </div>
          <div className="kpi-card">
            <div className="kpi-card__period">Total Cups Today</div>
            <div className="kpi-card__value">138</div>
            <div className="kpi-card__row"><span className="kpi-change kpi-change--up">↑ 12%</span><span className="kpi-card__sub">vs yesterday</span></div>
          </div>
        </div>
      </section>

      {/* Per-machine inventory cards */}
      <div className="all-machines-grid">
        {machineInventories.map((m, idx) => {
          const crit = criticalCount(m.items);
          const warn = warnCount(m.items);
          const isOffline = m.status === "offline";
          return (
            <div key={m.id} className={`machine-inv-card${isOffline?" is-offline":""}`} style={{"--delay":`${80+idx*70}ms`}}>
              <div className="machine-inv-card__header">
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.location}</p>
                </div>
                <div className={`mstatus mstatus--${m.status}`}>
                  <span className="mstatus__dot"/>{STATUS_LABELS[m.status]||m.status}
                </div>
              </div>

              <div className="mini-inv-list">
                {m.items.map((item, ii) => (
                  <div className="mini-inv-row" key={item.name}>
                    <span className="mini-inv-row__name">{item.name}</span>
                    <div className="mini-inv-track">
                      <div className={`mini-inv-fill mini-inv-fill--${item.tone}`}
                        style={{width:`${item.pct}%`,"--delay":`${100+idx*70+ii*30}ms`}}/>
                    </div>
                    <span className={`mini-inv-row__pct mini-inv-row__pct--${item.tone}`}>{item.pct}%</span>
                  </div>
                ))}
              </div>

              <div className="machine-inv-card__footer">
                <span><Icon name="chart" size={12}/>{m.rate}</span>
                <span><Icon name="clock" size={12}/>Refill: {m.lastRefill}</span>
                <span>
                  {crit > 0 && <span className="critical-badge"><Icon name="warning" size={10}/>{crit} Critical</span>}
                  {crit === 0 && warn > 0 && <span className="warn-badge">{warn} Low</span>}
                  {crit === 0 && warn === 0 && <span className="chip chip--green" style={{fontSize:"0.62rem"}}>Fully Stocked</span>}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Placeholder ──────────────────────────────────────────────────────────── */
function PlaceholderView({ title, description }) {
  return (
    <div className="page-stack">
      <article className="placeholder-card reveal" style={{"--delay":"100ms"}}>
        <div className="placeholder-card__icon"><Icon name="grid" size={20}/></div>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="placeholder-card__line"/>
        <div className="placeholder-card__line short"/>
      </article>
    </div>
  );
}

/* ── Root ─────────────────────────────────────────────────────────────────── */
export default function Page() {
  const [user,         setUser]         = useState(null);
  const [activeScreen, setActiveScreen] = useState("dashboard");
  const [range,        setRange]        = useState("weekly");
  const [menuOpen,     setMenuOpen]     = useState(false);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 980) setMenuOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!user) return <LoginScreen onLogin={setUser}/>;

  const copy     = screenMeta[activeScreen];
  const initials = user.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);

  const renderContent = () => {
    if (activeScreen==="dashboard") return <DashboardContent range={range} setRange={setRange}/>;
    if (activeScreen==="analytics") return <AnalyticsContent/>;
    if (activeScreen==="control")   return <MachineControlContent/>;
    if (activeScreen==="alerts")    return <AlertsPageContent/>;
    if (activeScreen==="inventory") return <InventoryContent/>;
    if (activeScreen==="machines")  return <AllMachinesContent/>;
    return <PlaceholderView title={copy.title} description={copy.subtitle}/>;
  };

  return (
    <main className="app-shell">
      <div className={`sidebar-overlay${menuOpen?" is-open":""}`} onClick={()=>setMenuOpen(false)}/>

      <aside className={`sidebar${menuOpen?" is-open":""}`}>
        <div className="sidebar-glow" aria-hidden="true"/>
        <div className="sidebar-brand">
          <div className="sidebar-brand__icon"><Icon name="logo" size={18}/></div>
          <span className="sidebar-brand__text">IntelliBrew</span>
        </div>
        <div className="plan-summary">
          <div className="plan-summary__label">CURRENT PLAN</div>
          <div className="plan-summary__title"><span>Pro Plan</span><em>PRO</em></div>
          <p>Renews on May 24, 2025</p>
        </div>
        <nav className="sidebar-nav">
          {sidebarSections.map(section => (
            <div className="sidebar-section" key={section.label}>
              <div className="sidebar-section__label">{section.label}</div>
              {section.items.map(item => (
                <button key={item.id} className={`sidebar-item${activeScreen===item.id?" is-active":""}`}
                  onClick={()=>{setActiveScreen(item.id);setMenuOpen(false);}}>
                  <span className="sidebar-item__icon"><Icon name={item.icon} size={16}/></span>
                  <span>{item.label}</span>
                  {item.badge && <span className={`sidebar-badge sidebar-badge--${item.badgeTone}`}>{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="sidebar-user__avatar">{initials}</div>
          <div className="sidebar-user__info">
            <span className="sidebar-user__name">{user.name}</span>
            <span className="sidebar-user__email">{user.email}</span>
          </div>
          <button className="sidebar-logout" onClick={()=>{setUser(null);setActiveScreen("dashboard");}} aria-label="Sign out">
            <Icon name="logout" size={15}/>
          </button>
        </div>
      </aside>

      <section className="content-shell">
        <header className="topbar">
          <div className="topbar__left">
            <button className="menu-button" onClick={()=>setMenuOpen(true)} aria-label="Open menu">
              <Icon name="menu" size={16}/>
            </button>
            <div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div>
          </div>
          <div className="topbar__right">
            <div className="plan-pill">PRO Plan Active</div>
            <button className="notification-button" aria-label="Notifications">
              <Icon name="bell" size={16}/>
              <span className="notification-button__dot"/>
            </button>
            <div className="user-chip">
              <div className="user-chip__avatar">{initials}</div>
              <div><strong>{user.name}</strong><span>{user.email}</span></div>
            </div>
          </div>
        </header>
        <div className="content-body">{renderContent()}</div>
      </section>
    </main>
  );
}
