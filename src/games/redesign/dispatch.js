
export const equipment = ['Gate','Ferry','Power','Cold room'];
export const assignments = [
  {title:'Cold cargo',brief:'Get both vans into the cold room. The crew can fix two things. Watch the clock.',faults:['Gate','Cold room'],old:['Ferry'],limit:7,parts:2, note:'The ferry was closed at six. The east gate is closed now.'},
  {title:'High water',brief:'Keep two shipments cold. Read the live reports before you spend a repair.',faults:['Ferry','Power'],old:['Gate'],limit:8,parts:2,note:'The gate was closed before. The ferry is closed now.'},
  {title:'The last run',brief:'Send one van by each route. Both must reach the cold room.',faults:['Gate','Ferry','Cold room'],old:['Power'],limit:9,parts:3,split:true,note:'Power was off at six. The dock crew says the power is on now.'},
].map(assignment=>({...assignment,hint:'Old reports use “was”. Live reports use “is”. A van with a clear route advances when you spend a minute.'}));
const destination = ['Gate','Ferry'];
export const start = caseData=>({turn:0,parts:caseData.parts,closed:caseData.faults,records:{},selected:'Gate',archive:false,vans:[{at:0,lane:0},{at:0,lane:1}],message:'Read and compare reports. Fix a problem or route a van to move time.'});
export function advance(caseData,s,action) {
  if (s.outcome) return s;
  if (action.type==='archive') return {...s,archive:!s.archive};
  if (action.type==='select') return equipment.includes(action.id)?{...s,selected:action.id}:s;
  const {selected}=s;
  let parts=s.parts, closed=s.closed, records=s.records, vans=s.vans, note='';
  if (action.type==='read') {
    const old=s.archive;
    const isDown=(old?caseData.old:closed).includes(selected);
    const message=selected+(old?(isDown?' was off at six.':' was working at six.'):(isDown?' is off now.':' is working now.'));
    if (old) return {...s,message,records:{...records,[selected+' at six']:message}};
    note=message; records={...records,[selected]:message};
  } else if (action.type==='repair' && parts>0) {
    parts--; closed=closed.filter(id=>id!==selected);
    note=selected+(closed.length===s.closed.length?' was already working. One part used.':' is working again.');
    records={...records,[selected]:note};
  } else if (action.type==='route' && (action.lane===0||action.lane===1)) {
    if (!vans[action.id]||vans[action.id].at>1||vans[action.id].lane===action.lane) return s;
    vans=vans.map((van,i)=>i===action.id?{...van,lane:action.lane}:van);
    note='Van '+(action.id+1)+' takes the '+destination[action.lane].toLowerCase()+' route.';
  } else if (action.type==='wait') note='One minute passes.';
  else return s;
  vans=vans.map(van=>{
    if (van.at===0 && !closed.includes('Power')) return {...van,at:1};
    if (van.at===1 && !closed.includes(destination[van.lane])) return {...van,at:2};
    if (van.at===2 && !closed.includes('Cold room')) return {...van,at:3};
    return van;
  });
  const turn=s.turn+1;
  const delivered=vans.every(v=>v.at===3);
  const success=delivered&&(!caseData.split||vans[0].lane!==vans[1].lane);
  const ended=delivered||turn>=caseData.limit;
  return {...s,turn,closed,parts,vans,records,message:note,
    outcome:ended?{success,title:success?'Cargo cold':delivered?'Wrong delivery routes':'Cargo too warm',text:success?'Both shipments reached the cold room.':delivered?'The order needed one van on each route.':'The clock ran out before both vans reached the cold room.'}:null};
}
