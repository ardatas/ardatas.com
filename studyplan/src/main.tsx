import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarDays, Download, Link2, Search, Check, Plus, X, SlidersHorizontal, Rows3, PanelLeft, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './components/ui/dialog';
import SortableSidebarNav from './components/ui/c-sortable-6';
import { PlannerSidebar } from './components/ui/planner-sidebar';
import { EventManager, formatDate } from './components/ui/event-manager';
import { ClearSelections } from './components/ui/clear-selections';
import { TutorWheel } from './components/ui/tutor-wheel';
import { canVisit, emptyTutorWeek, normalizeTutorWeek, tutorWeekKey } from './tutor-week';
import type { TutorWeek } from './tutor-week';
import { calendarEvents } from './calendar-events';
import type { CalendarEvent } from './calendar-events';
import { courses,slots,termSource } from './data';
import { activeOccurrences, berlinNow, conflicts, DEFAULT_PLAN, encodePlan, parsePlan, days, weekday } from './model';
import type { Plan,Slot } from './model';
import { exportICS } from './calendar';
import './style.css';
import './sidebar.css';
import {courseStyle} from './course-colors';
const noVisits: string[] = [];
const storageKey='studyplan:v1';
function initial(){let plan:Plan=structuredClone(DEFAULT_PLAN),notice='',shared=false;try{const raw=localStorage.getItem(storageKey);if(raw)plan=parsePlan(raw,slots);}catch{notice='Saved schedule could not be loaded. You can build a new one.';}
 if(location.hash.startsWith('#plan=')){try{plan=parsePlan(decodeURIComponent(location.hash.slice(6)),slots);shared=true;notice='Shared schedule opened. Save a copy to keep it on this device.';}catch{notice='This schedule link is invalid or uses a different data version. Your saved schedule is unchanged.';}}
 return {plan,notice,shared};}
type Preferences={course:string;query:string;kind:string;mode:'browse'|'mine'};
const preferencesKey='studyplan:preferences:v1';
const defaultPreferences:Preferences={course:'gbs',query:'',kind:'all',mode:'browse'};
function readPreferences():{value:Preferences;notice:string}{
 try{const raw=localStorage.getItem(preferencesKey);if(!raw)return {value:defaultPreferences,notice:''};const value=JSON.parse(raw);
  if(!['all',...courses.map(c=>c.id)].includes(value.course)||typeof value.query!=='string'||value.query.length>200||!['all','Tutorial','Lecture','Help session'].includes(value.kind)||!['browse','mine'].includes(value.mode))throw Error();
  return {value,notice:''};
 }catch{return {value:defaultPreferences,notice:'Saved filters could not be loaded. Default filters are shown.'};}
}
function App({loaded, loadedPreferences}: {
  loaded: ReturnType<typeof initial>;
  loadedPreferences: ReturnType<typeof readPreferences>;
}){
 const [plan,setPlan]=useState(loaded.plan);const [notice,setNotice]=useState(loaded.notice||loadedPreferences.notice);const [saved,setSaved]=useState(!loaded.shared);const [shared,setShared]=useState(loaded.shared);
 const [showSlots,setShowSlots]=useState(false);const [course,setCourse]=useState(loadedPreferences.value.course);const [query,setQuery]=useState(loadedPreferences.value.query);const [kind,setKind]=useState(loadedPreferences.value.kind);const [mode,setMode]=useState<'browse'|'mine'>(loadedPreferences.value.mode);const [now,setNow]=useState(berlinNow());
 const [weekState,setWeekState]=useState<TutorWeek>(()=>{try{return normalizeTutorWeek(JSON.parse(localStorage.getItem(tutorWeekKey)||'null'),slots,berlinNow().date);}catch{return emptyTutorWeek(berlinNow().date);}});
 const week=useMemo(()=>normalizeTutorWeek(weekState,slots,now.date),[weekState,now.date]);
 const [weekError,setWeekError]=useState('');
 useEffect(()=>{try{localStorage.setItem(tutorWeekKey,JSON.stringify(week));setWeekError('');}catch{setWeekError('Weekly visits and wheel choices could not be saved in this browser.');}},[week]);
 useEffect(()=>{const sync=(event:StorageEvent)=>{if(event.key!==tutorWeekKey&&event.key!==null)return;try{setWeekState(normalizeTutorWeek(JSON.parse(event.newValue||'null'),slots,berlinNow().date));}catch{setWeekState(emptyTutorWeek(berlinNow().date));}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 const [sidebarOpen,setSidebarOpen]=useState(false);
 const [navOrder,setNavOrder]=useState(['browse','mine','slots']);
 const utilityTrigger=useRef<HTMLElement|null>(null);
 const detailTrigger=useRef<HTMLElement|null>(null);
 const [detail,setDetail]=useState<{slot:Slot;date?:string}|null>(null);const [panel,setPanel]=useState<'export'|'share'|'settings'|'sources'|'clear'|null>(null);const [range,setRange]=useState({from:plan.from,to:plan.to});
 const [storageError,setStorageError]=useState('');const [preferenceError,setPreferenceError]=useState('');const [confirmReset,setConfirmReset]=useState(false);
 useEffect(()=>{const onHash=()=>{if(!location.hash.startsWith('#plan='))return;try{const next=parsePlan(decodeURIComponent(location.hash.slice(6)),slots);setShared(true);setSaved(false);setPlan(next);setNotice('Shared schedule opened. Save a copy to keep it on this device.');}catch{setNotice('This schedule link is invalid or uses a different data version. Your saved schedule is unchanged.');}};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash);},[]);
 useEffect(()=>{const refresh=()=>{const next=berlinNow();setNow(previous=>previous.date===next.date&&previous.time===next.time?previous:next);};const timer=setInterval(refresh,1000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[]);
 // Keep ordinary tabs on the latest saved plan; shared previews remain independent.
 useEffect(()=>{
  if(shared)return;
  const sync=(event:StorageEvent)=>{
   if(event.key!==storageKey&&event.key!==null)return;
   try{
    // Read current storage instead of replaying an older queued storage event.
    const raw=localStorage.getItem(storageKey);
    const next=raw?parsePlan(raw,slots):structuredClone(DEFAULT_PLAN);
    setPlan(previous=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
   }catch{setNotice('The schedule saved in another tab could not be loaded. Your current plan is unchanged.');}
  };
  window.addEventListener('storage',sync);
  return()=>window.removeEventListener('storage',sync);
 },[shared]);
 useEffect(()=>{if(shared)return;try{localStorage.setItem(storageKey,JSON.stringify(plan));setSaved(true);setStorageError('');}catch{setSaved(false);setStorageError('Device storage is unavailable. Use Share to keep a copy of your schedule.');}},[plan,shared]);
 useEffect(()=>{if(shared)return;try{localStorage.setItem(preferencesKey,JSON.stringify({course,query,kind,mode}));setPreferenceError('');}catch{setPreferenceError('Filters could not be saved on this device.');}},[course,query,kind,mode,shared]);
 function resetSavedPlan(){let failed=false;try{localStorage.removeItem(storageKey);localStorage.removeItem(preferencesKey);}catch{failed=true;}
  setWeekState(emptyTutorWeek(berlinNow().date));setPlan(structuredClone(DEFAULT_PLAN));setCourse(defaultPreferences.course);setQuery('');setKind('all');setMode('browse');setShowSlots(false);setShared(false);setConfirmReset(false);setDetail(null);setPanel(null);setRange({from:DEFAULT_PLAN.from,to:DEFAULT_PLAN.to});history.replaceState(null,'',location.pathname);
  setNotice(failed?'Plan reset for this visit. Browser storage could not be cleared.':'Saved plan, weekly visits, wheel choices, and filters reset on this device.');
 }
 const detailEvent=detail&&(detail.slot.occurrences.find(o=>o.date===detail.date)||detail.slot.occurrences.find(o=>canVisit(detail.slot,o,now.date))||detail.slot.occurrences.find(o=>o.date>=plan.from&&['scheduled','provisional'].includes(o.status))||detail.slot.occurrences[0]);
 function toggleVisit(){
  if(!detail||!detailEvent||!canVisit(detail.slot,detailEvent,berlinNow().date))return;
  const current=normalizeTutorWeek(weekState,slots,berlinNow().date);
  const removing=current.visited.includes(detailEvent.id);
  setWeekState({...current,visited:removing?current.visited.filter(id=>id!==detailEvent.id):[...current.visited,detailEvent.id],restored:current.restored.filter(id=>id!==detail.slot.course)});
 }
 const update=(next:Plan)=>{setSaved(false);setPlan(next);};
 const toggle=(id:string)=>update({...plan,selected:plan.selected.includes(id)?plan.selected.filter(x=>x!==id):[...plan.selected,id]});
 const matches=(s:Slot)=>{const c=courses.find(c=>c.id===s.course)!;return(kind==='all'||s.kind===kind)&&(!query||[s.label,s.kind,c.name,c.short,c.code,...s.occurrences.map(o=>o.tutor+' '+o.room)].join(' ').toLowerCase().includes(query.toLowerCase()));};
 const filtered=slots.filter(s=>(course==='all'||s.course===course)&&matches(s));
 const shown=mode==='mine'?slots.filter(s=>(plan.selected.includes(s.id)||s.occurrences.some(o=>week.visited.includes(o.id)))&&matches(s)):filtered;
 const events=useMemo(()=>calendarEvents(slots,shown,plan,mode==='browse',week.visited),[shown,plan,mode,week.visited]);
 const clashes=useMemo(()=>conflicts(slots,plan),[plan]);const clashDays=new Set(clashes.map(p=>p.a.event.date));
 const total=slots.filter(s=>plan.selected.includes(s.id)).reduce((n,s)=>n+activeOccurrences(s,plan,false).length,0);
 const titleFor=(s:Slot)=>`${courses.find(c=>c.id===s.course)!.short} · ${s.label}`;
 const shareURL=location.origin+location.pathname+encodePlan(plan);
 function exportFile() {
  if (!total) return;
  let calendar: string;
  try {
   calendar = exportICS(slots, plan);
  } catch {
   setPanel(null);
   setNotice('Calendar export failed because the selected schedule contains invalid event data.');
   return;
  }
  const url = URL.createObjectURL(new Blob([calendar], {type:'text/calendar;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'studyplan-2026-27.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  setNotice(`Downloaded ${total} dated sessions. Import the file into your calendar.`);
 }
 function openPanel(next:NonNullable<typeof panel>){const trigger=document.activeElement;utilityTrigger.current=trigger instanceof HTMLElement?(trigger.closest('.planner-sidebar')&&window.matchMedia('(max-width: 1000px)').matches?document.getElementById('planner-controls-toggle'):trigger):null;setSidebarOpen(false);setPanel(next);}
 function saveCopy(){setShared(false);history.replaceState(null,'',location.pathname);setNotice('Your copy is now saved on this device.');}
 return <div className="app-shell"><header className="site-header"><div className="identity"><CalendarDays size={24}/><div><h1>TUM Computer Science · Semester 3</h1><p>Technical University of Munich · Winter 2026/27 · Independent, unofficial planner</p></div></div><button id="planner-controls-toggle" className="sidebar-toggle" aria-label="Open planner controls" aria-expanded={sidebarOpen} aria-controls="planner-controls" onClick={()=>setSidebarOpen(true)}><PanelLeft size={19}/><span>Controls</span></button></header>
 <div className="planner-workspace">
 <PlannerSidebar open={sidebarOpen} onOpenChange={setSidebarOpen}>
  <div className="sidebar-scroll-content">
  <SortableSidebarNav order={navOrder} onOrderChange={setNavOrder} items={[
   {id:'browse',label:'Find tutorials',icon:<Search size={18}/>,active:mode==='browse'&&!showSlots,onSelect:()=>{setMode('browse');setShowSlots(false);setSidebarOpen(false);}},
   {id:'mine',label:'My plan',icon:<CalendarDays size={18}/>,count:plan.selected.length+week.visited.length,active:mode==='mine'&&!showSlots,onSelect:()=>{setMode('mine');setShowSlots(false);setSidebarOpen(false);}},
   {id:'slots',label:showSlots?'Calendar':'Slot list',icon:<Rows3 size={18}/>,className:'slots-toggle',active:showSlots,onSelect:()=>{setShowSlots(!showSlots);setSidebarOpen(false);}},
  ]}/>
  <section className="sidebar-filters" aria-labelledby="filter-heading">
   <h2 id="filter-heading" className="sidebar-section-title">Filters</h2>
   <label className="sidebar-field"><span>Course</span><select className="course-select" style={courseStyle(course)} aria-label="Courses" value={course} onChange={e=>{setCourse(e.target.value);setMode('browse');}}><option value="all">All courses</option>{courses.map(c=><option key={c.id} value={c.id}>{c.short} · {c.name}</option>)}</select></label>
   <label className="sidebar-field"><span>Search</span><span className="search"><Search size={17}/><input aria-label="Search courses, tutors or rooms" placeholder="Course, tutor or room…" value={query} maxLength={200} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={15}/></button>}</span></label>
   <label className="sidebar-field"><span>Session type</span><select aria-label="Session type" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All sessions</option><option>Tutorial</option><option>Lecture</option><option>Help session</option></select></label>
  </section>
  <section className="sidebar-courses" aria-labelledby="courses-heading"><h2 id="courses-heading" className="sidebar-section-title">Courses <span>Selected slots</span></h2>
   <div className="course-legend" aria-label="Course colours and selected slots">{courses.map(c=>{const count=slots.filter(s=>s.course===c.id&&plan.selected.includes(s.id)).length;return <button key={c.id} style={courseStyle(c.id)} aria-label={`${c.short}: ${count} selected slots; browse course`} aria-pressed={course===c.id&&mode==='browse'} onClick={()=>{setCourse(c.id);setMode('browse');}}><span className="course-dot"/><span className="course-name">{c.short}</span><span className="course-count">{count}</span></button>;})}</div>
  </section>
  </div>
  <div className="sidebar-bottom">
   <button className="range-button" aria-label="Schedule dates & exclusions" onClick={()=>{setRange({from:plan.from,to:plan.to});setConfirmReset(false);setSidebarOpen(false);openPanel('settings');}}><SlidersHorizontal size={17}/><span>Schedule dates<small>{formatDate(plan.from)} – {formatDate(plan.to)}</small></span></button>
   <div className="main-actions"><button aria-label="Clear selections" onClick={()=>openPanel('clear')}><Trash2 size={16}/><span>Clear selections</span></button>{shared&&<button onClick={()=>{saveCopy();setSidebarOpen(false);}}>Save a copy</button>}<button aria-label="Share" onClick={()=>{setSidebarOpen(false);openPanel('share');}}><Link2 size={16}/><span>Share</span></button><button aria-label="Export calendar" className="primary" disabled={!plan.selected.length} onClick={()=>{setSidebarOpen(false);openPanel('export');}}><Download size={16}/><span>Export calendar</span></button></div>
  </div>
 </PlannerSidebar>
 <main>
 {(notice||storageError||preferenceError||weekError)&&<div className="notice" role="status"><span>{storageError||preferenceError||weekError||notice}</span><button aria-label="Dismiss notice" onClick={()=>{setNotice('');setStorageError('');setPreferenceError('');setWeekError('');}}><X size={16}/></button></div>}
 {clashes.length>0&&<div className="conflict" role="status"><strong>{clashDays.size} dates with overlaps</strong><span>{titleFor(clashes[0].a.slot)} and {titleFor(clashes[0].b.slot)} · {formatDate(clashes[0].a.event.date)}</span><button onClick={()=>{setMode('mine');setQuery('');setKind('all');setShowSlots(false);}}>Review my timetable</button></div>}
 <div className="calendar-area"><div className="calendar-host" hidden={showSlots}><EventManager rangeFrom={plan.from} rangeTo={plan.to} events={events} browsing={mode==='browse'} today={now.date} now={now.time} initialDate={now.date>=plan.from&&now.date<=plan.to?now.date:plan.from} onEventClick={(e:CalendarEvent,returnTarget?:HTMLElement)=>{detailTrigger.current=returnTarget||null;setDetail({slot:e.slot,date:e.date});}}/></div>
 {showSlots&&<section className="catalogue"><div className="catalogue-heading"><div><p className="eyebrow">{mode==='mine'?'SELECTED SLOTS':'AVAILABLE SLOTS'}</p><h2>{mode==='mine'?'Your selection':course==='all'?'All courses':courses.find(c=>c.id===course)!.name}</h2></div><span>{shown.length} options</span></div>{!shown.length&&<p className="empty-state">No matching slots. Clear your search or choose another course.</p>}<div className="slot-list">{shown.map(s=>{const o=s.occurrences.find(o=>o.date>=now.date&&['scheduled','provisional'].includes(o.status))||s.occurrences.find(o=>o.status==='scheduled'||o.status==='provisional')||s.occurrences[0];const cancelled=s.occurrences.every(o=>o.status==='cancelled');return <article key={s.id} className={`slot-row ${plan.selected.includes(s.id)?'selected-slot':''}`} data-kind={s.kind} style={courseStyle(s.course,s.kind)}><button className="slot-summary" onClick={click=>{detailTrigger.current=click.currentTarget;setDetail({slot:s});}}><span className="slot-day">{days[weekday(o.date)]}<b>{o.start}</b></span><span><strong>{titleFor(s)}</strong><span>{o.start}–{o.end} · {o.tutor}</span><small>{o.room} · {s.kind}{s.closedFrom?' · Closed from '+formatDate(s.closedFrom,{day:'numeric',month:'short'}):cancelled?' · Cancelled':o.status==='provisional'?' · Provisional dates':''}</small></span></button><button className={`add-slot ${plan.selected.includes(s.id)?'is-added':''}`} disabled={cancelled} aria-label={`${plan.selected.includes(s.id)?'Remove':'Add'} ${titleFor(s)}`} onClick={()=>toggle(s.id)}>{plan.selected.includes(s.id)?<Check size={17}/>:<Plus size={17}/>}<span>{cancelled?'Cancelled':plan.selected.includes(s.id)?'Added':'Add'}</span></button></article>;})}</div></section>}
 </div></main></div><footer><span className="save-status">{shared?'Shared preview':saved?'✓ Saved on this device':'Unsaved'}</span><span>Planning does not register you for a tutorial.</span><button className="text-button" onClick={()=>openPanel('sources')}>Sources & notes · checked 28 Oct 2026</button></footer>
 <Dialog open={!!detail} onOpenChange={open=>!open&&setDetail(null)}><DialogContent className="detail-dialog" style={detail?courseStyle(detail.slot.course,detail.slot.kind):undefined} onCloseAutoFocus={event=>{event.preventDefault();if(detailTrigger.current?.isConnected)detailTrigger.current.focus();else (document.querySelector<HTMLButtonElement>('.slots-toggle')||document.getElementById('planner-controls-toggle'))?.focus();}}><DialogHeader><DialogTitle>{detail&&titleFor(detail.slot)}</DialogTitle><DialogDescription>{detail?.slot.kind} · Europe/Berlin</DialogDescription></DialogHeader>{detail&&<>{detailEvent&&<dl className="detail-facts"><div><dt>Time</dt><dd>{detailEvent.start}–{detailEvent.end} · {formatDate(detailEvent.date,{weekday:'short',day:'numeric',month:'short'})}</dd></div><div><dt>Tutor</dt><dd>{detailEvent.tutor}</dd></div><div><dt>Room</dt><dd>{detailEvent.room}</dd></div></dl>}{detail.date&&events.find(e=>e.slot.id===detail.slot.id&&e.date===detail.date)?.conflictLabels.length? <p className="warning-text">Overlaps your plan: {events.find(e=>e.slot.id===detail.slot.id&&e.date===detail.date)!.conflictLabels.join('; ')}</p>:null}<p className="source-meta">Checked {formatDate(detail.slot.checkedAt.slice(0,10),{day:'numeric',month:'short',year:'numeric'})} · <a href={detail.slot.source} target="_blank" rel="noreferrer">Official source ↗</a></p><button className="primary" disabled={detail.slot.occurrences.every(o=>o.status==='cancelled')} onClick={()=>toggle(detail.slot.id)}>{plan.selected.includes(detail.slot.id)?'Remove from my timetable':'Add to my timetable'}</button>{detail.slot.kind==='Tutorial'&&<><label className="visit-date">Single session<select aria-label="Single session date" value={detailEvent?.id||''} onChange={e=>{const event=detail.slot.occurrences.find(o=>o.id===e.target.value)!;setDetail({...detail,date:event.date});}}>{detail.slot.occurrences.map(o=><option key={o.id} value={o.id}>{formatDate(o.date,{weekday:'short',day:'numeric',month:'short'})} · {o.start}</option>)}</select></label><button disabled={!detailEvent||!canVisit(detail.slot,detailEvent,now.date)} onClick={toggleVisit}>{detailEvent&&week.visited.includes(detailEvent.id)?'Remove this visit':'Add this session · mark visited'}</button><small className="muted">This date only · current week only · saved in this browser. Clears next Monday.</small></>}<details className="date-details"><summary>Dates & exceptions</summary><p className="muted">Uncheck a date to skip it in your timetable and export.</p><div className="occurrence-list">{detail.slot.occurrences.filter(o=>o.date>=plan.from&&o.date<=plan.to).map(o=><label key={o.id} className={detail.date===o.date?'focused-date':''}><input type="checkbox" disabled={!['scheduled','provisional'].includes(o.status)} checked={['scheduled','provisional'].includes(o.status)&&!plan.excluded.includes(o.id)} onChange={()=>update({...plan,excluded:plan.excluded.includes(o.id)?plan.excluded.filter(x=>x!==o.id):[...plan.excluded,o.id]})}/><span><strong>{formatDate(o.date,{weekday:'short',day:'numeric',month:'short'})} · {o.start}–{o.end}</strong><small>{o.tutor} · {o.room}</small>{o.status==='source-conflict'&&<small className="warning-text">Excluded: {o.conflictReason||'Timetable conflicts with a published university holiday.'}{o.conflictSource&&<> <a href={o.conflictSource} target="_blank" rel="noreferrer">University notice ↗</a></>}</small>}{o.status==='cancelled'&&<small className="warning-text">Cancelled by the source</small>}{o.status==='provisional'&&<small>Provisional date</small>}</span></label>)}</div></details><details className="schedule-notes"><summary>Schedule notes</summary><p>{detail.slot.note}</p></details></>}</DialogContent></Dialog>
 <TutorWheel now={now} state={week} onChange={setWeekState} onChoose={({slot,event})=>{detailTrigger.current=document.querySelector('.wheel-trigger');setDetail({slot,date:event.date});}}/>
 <Dialog open={!!panel} onOpenChange={open=>!open&&setPanel(null)}><DialogContent className="utility-dialog" onCloseAutoFocus={event=>{event.preventDefault();if(utilityTrigger.current?.isConnected)utilityTrigger.current.focus();else document.getElementById('planner-controls-toggle')?.focus();}}><DialogHeader><DialogTitle>{panel==='export'?'Export your calendar':panel==='share'?'Share your schedule':panel==='settings'?'Schedule dates':panel==='clear'?'Clear selections':'Sources & notes'}</DialogTitle><DialogDescription>{panel==='export'?'Google Calendar · Apple Calendar · iOS':panel==='share'?'Anyone with this link can open a copy.':panel==='settings'?'Choose the dates to display and export.':panel==='clear'?'Choose a scope, then confirm the deletion.':'Source coverage and limitations.'}</DialogDescription></DialogHeader>
 {panel==='export'&&<><p>{formatDate(plan.from)} – {formatDate(plan.to,{day:'numeric',month:'short',year:'numeric'})} · {plan.selected.length} selected slots</p><p><strong>{total} dated sessions</strong> will be exported. Cancelled sessions, holiday conflicts, and your skipped dates are excluded.</p>{clashes.length>0&&<p className="warning-text">Your selection contains overlapping sessions. These are included.</p>}<button className="primary" disabled={!total} onClick={exportFile}><Download size={16}/>Download .ics</button><details><summary>How to import</summary><p>Google Calendar on desktop: Settings → Import & export → select the .ics file and a destination calendar.</p><p>On Mac, open the .ics file in Calendar. For iPhone/iPad, import on Mac into an iCloud calendar that syncs to your device, or open the file in an app that supports calendar attachments.</p><p>This is a snapshot, not a subscription. Import into a separate calendar; remove the old imported calendar before re-importing to avoid duplicates.</p></details></>}
 {panel==='share'&&<><label className="field-label">Schedule link<textarea readOnly value={shareURL} rows={4} onFocus={e=>e.target.select()}/></label><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(shareURL);setNotice('Schedule link copied.');}catch{setNotice('Copy the schedule link from the text field.');}}}><Link2 size={16}/>Copy link</button><p className="muted">The link contains your recurring slots, date range, and skipped dates. Weekly visits and wheel choices stay private in this browser. Changes on one device don’t update copies elsewhere.</p></>}
 {panel==='clear'&&<ClearSelections slots={slots} plan={plan} visited={shared?noVisits:week.visited} today={now.date} shared={shared} onCancel={()=>setPanel(null)} onClear={result=>{update(result.plan);if(!shared)setWeekState({...week,visited:result.visited});setPanel(null);setNotice('Selections cleared'+(shared?' from this shared preview.':'.'));}}/>}
 {panel==='settings'&&<><form onSubmit={e=>{e.preventDefault();try{update(parsePlan(JSON.stringify({...plan,...range}),slots));setPanel(null);setShowSlots(false);}catch(error){setNotice((error as Error).message);}}}><label className="field-label">From<input aria-label="Schedule start" type="date" min="2026-10-12" max="2027-02-28" value={range.from} required onChange={e=>setRange({...range,from:e.target.value})}/></label><label className="field-label">Through<input aria-label="Schedule end" type="date" min={range.from} max="2027-02-28" value={range.to} required onChange={e=>setRange({...range,to:e.target.value})}/></label><p>TUM’s teaching period ends on <strong>5 February 2027</strong>. Later dates do not create extra sessions.</p><p>No tutorials on university holidays: 3 December and 24 December–6 January inclusive are excluded.</p><p>{plan.excluded.length} manually skipped dates.</p>{plan.excluded.length>0&&<button type="button" onClick={()=>update({...plan,excluded:[]})}>Restore skipped dates</button>}<button type="submit" className="primary">Apply dates</button></form><a href={termSource} target="_blank" rel="noreferrer">Published semester dates ↗</a><div className="reset-section">{confirmReset?<><p>Clear the saved tutorial plan, weekly visits, wheel choices, and filters on this device? Shared links already sent will keep their contents.</p><div className="reset-actions"><button onClick={()=>setConfirmReset(false)}>Keep saved plan</button><button className="reset-confirm" onClick={resetSavedPlan}>Reset plan and filters</button></div></>:<button className="text-button" onClick={()=>setConfirmReset(true)}>Reset saved plan</button>}</div></>}
 {panel==='sources'&&<><p>Independent planning tool, not affiliated with TUM. For information only: check official sources for changes. No guarantee of completeness or accuracy. Mandatory legal liability remains unaffected.</p><p>Schedule snapshot checked on 28 October 2026. Source links may require a TUM login. Times are Europe/Berlin.</p>{courses.map(c=><div className="source-row" key={c.id}><a href={c.source} target="_blank" rel="noreferrer">{c.short} ↗</a><p>{c.coverage}</p></div>)}<p>Analysis and GDB lectures have not been imported. GDB dates follow the published weekly sequence through 5 February 2027, excluding university holidays and teaching breaks. Missing tutor names are marked “Not published”.</p><p>University holiday conflicts and Garching sessions overlapping the FVV/SVV teaching suspensions (28 October and 10 November, 10:00–11:30) are retained in details but excluded from the timetable and exports. Check the course for replacement or shortened sessions.</p><a href={termSource} target="_blank" rel="noreferrer">TUM teaching period and holidays ↗</a><p>Dates after 5 February remain editable for planning; only sourced sessions are exported. Course-specific changes can occur after this snapshot.</p><p>Your plan is saved in this browser. No account, analytics, or server upload is used. Sharing is a link you choose to send.</p></>}
 </DialogContent></Dialog></div>;
}
const root = createRoot(document.getElementById('app')!);
if (window.self === window.top) {
  root.render(<App loaded={initial()} loadedPreferences={readPreferences()} />);
} else {
  root.render(<main><a href={location.href} target="_blank" rel="noopener noreferrer">Open Studyplan in a new tab</a></main>);
}
