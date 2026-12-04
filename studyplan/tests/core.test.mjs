import {test} from 'node:test';
import assert from 'node:assert/strict';
import ICAL from 'ical.js';
import {applyAssemblyException,applyHolidayException,teachingFreeReason} from '../src/exceptions.ts';
import {slots} from '../src/data.ts';
import {exportICS,berlinUTC,foldLine,escapeICS} from '../src/calendar.ts';
import {DEFAULT_PLAN,parsePlan,encodePlan,activeOccurrences,conflicts,layout,monday,berlinNow} from '../src/model.ts';
const plan=(selected,extra={})=>({...DEFAULT_PLAN,selected,...extra});
test('all 127 sourced slots have valid, unique dated occurrences',()=>{
 assert.equal(slots.length,127);const ids=new Set();
 for(const s of slots){assert.match(s.source,/^https:\/\//);assert.ok(s.checkedAt);assert.ok(s.occurrences.length);for(const e of s.occurrences){assert.ok(!ids.has(e.id),e.id);ids.add(e.id);assert.ok(e.start<e.end);assert.match(e.date,/^202[67]-\d\d-\d\d$/);assert.ok(e.room);assert.ok(e.tutor);}}
});
test('Berlin times stay correct across DST and independent of host timezone',()=>{
 assert.equal(berlinUTC('2026-10-23','10:00'),'20261023T080000Z');assert.equal(berlinUTC('2026-10-28','10:00'),'20261028T090000Z');assert.equal(berlinUTC('2027-03-29','10:00'),'20270329T080000Z');assert.deepEqual(berlinNow(new Date('2026-10-27T23:30:00Z')),{date:'2026-10-28',time:'00:30'});assert.equal(monday('2026-10-28'),'2026-10-26');
});
test('GBS online lectures, missing Wednesdays, and last lecture are exact',()=>{
 const mon=slots.find(s=>s.id==='gbs-lecture-mon'),wed=slots.find(s=>s.id==='gbs-lecture-wed');assert.equal(mon.occurrences.find(e=>e.date==='2026-11-16').room,'Online');assert.equal(mon.occurrences.find(e=>e.date==='2027-01-25').room,'Online');assert.ok(!wed.occurrences.some(e=>['2026-11-18','2026-12-09','2026-12-23','2027-02-03'].includes(e.date)));assert.equal(wed.occurrences.at(-1).date,'2027-01-27');
});
test('IT replacement Friday only, cancelled group and published times preserved',()=>{
 const lecture=slots.find(s=>s.id==='its-lectures');assert.ok(!lecture.occurrences.some(e=>e.date==='2026-11-10'));assert.equal(lecture.occurrences.find(e=>e.date==='2026-11-20').start,'08:00');assert.ok(lecture.occurrences.some(e=>e.date==='2026-11-17'));assert.equal(lecture.occurrences.filter(e=>new Date(e.date).getUTCDay()===5).length,1);assert.equal(activeOccurrences(slots.find(s=>s.id==='its-13'),plan(['its-13'])).length,0);assert.equal(slots.find(s=>s.id==='ana-11').occurrences[0].start,'15:15');
});
test('holiday source conflicts never exported, even with provisional opted in',()=>{
 const all=plan(slots.map(s=>s.id));const ics=exportICS(slots,all,true);assert.ok(!ics.includes('DTSTART:20261203'));for(const s of slots)for(const e of activeOccurrences(s,all)){assert.ok(e.date<'2026-12-24'||e.date>'2027-01-06');}
});
test('GDB follows the weekly sequence by default with date bounds, exclusions and stable UIDs',()=>{
 const s=slots.find(s=>s.id==='gdb-03');assert.ok(activeOccurrences(s,plan([s.id]),false).length>0);assert.ok(s.occurrences.every(e=>e.status!=='provisional'));assert.ok(exportICS(slots,plan([s.id])).includes('UID:gdb-03-'));assert.ok(!exportICS(slots,plan([s.id])).includes('STATUS:TENTATIVE'));
 const p=plan([s.id],{from:'2026-10-28',to:'2026-11-04',excluded:['gdb-03-2026-11-04']});const parsed=new ICAL.Component(ICAL.parse(exportICS(slots,p)));const events=parsed.getAllSubcomponents('vevent');assert.equal(events.length,1);assert.equal(events[0].getFirstPropertyValue('uid'),'gdb-03-2026-10-28@studyplan.ardatas.com');assert.equal(events[0].getFirstPropertyValue('dtstart').toString(),'2026-10-28T07:00:00Z');
});
test('ICS round-trips Unicode, escaping, UTF8 byte folding and CRLF',()=>{
 const slot={...slots[0],id:'fixture',label:'Ä'.repeat(90)+', ; \\ \n text',occurrences:[{...slots[0].occurrences[0],id:'fixture-event',date:'2026-10-28',room:'Room, 1; Ä\\B\nNext'}]};const ics=exportICS([slot],plan(['fixture']));assert.ok(!/(.)(?<!\r)\n/.test(ics));for(const line of ics.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75);const event=new ICAL.Component(ICAL.parse(ics)).getFirstSubcomponent('vevent');assert.equal(event.getFirstPropertyValue('location'),slot.occurrences[0].room);assert.equal(event.getFirstPropertyValue('summary'),slot.course.toUpperCase()+' · '+slot.label);assert.equal(escapeICS('a,b;c\\d\ne'),'a\\,b\\;c\\\\d\\ne');assert.ok(foldLine('😀'.repeat(80)).includes('\r\n '));
});
test('calendar export refuses malformed UID and URL fields before returning a file', () => {
 const slot = slots.find(s => s.id === 'gbs-624');
 const event = {...slot.occurrences[0], date:'2026-11-04', status:'scheduled'};
 const render = (...events) => exportICS([{...slot, occurrences:events}], plan([slot.id]));
 const parsed = new ICAL.Component(ICAL.parse(render(event))).getFirstSubcomponent('vevent');
 assert.equal(parsed.getFirstPropertyValue('url'), event.source);
 assert.equal(parsed.getFirstPropertyValue('uid'), event.id + '@studyplan.ardatas.com');
 for (const id of ['', event.id + '\r\nsecond-line', event.id + '\n', 'gbs-session-01']) {
  assert.throws(() => render({...event, id}), /event ID|session reference/);
 }
 assert.throws(() => render(event, event), /duplicate/);
 for (const source of [event.source + '\r\nsecond-line', event.source + '/other',
  'https://outside.invalid/', 'http://gbs.cm.in.tum.de/', 'https://name@gbs.cm.in.tum.de/']) {
  assert.throws(() => render({...event, source}), /calendar source|session reference/);
 }
});
test('overlaps use actual dates, not just weekdays, and exclude skipped sessions',()=>{
 const a=slots.find(s=>s.id==='its-16'),b=slots.find(s=>s.id==='its-17');const p=plan([a.id,b.id]);assert.ok(conflicts(slots,p).length>0);const excluded=b.occurrences.map(e=>e.id);assert.equal(conflicts(slots,{...p,excluded}).length,0);
});
test('interval lane layout handles partial and transitive overlaps',()=>{
 const events=layout([{start:'10:00',end:'11:00'},{start:'10:30',end:'12:00'},{start:'11:00',end:'11:30'},{start:'12:00',end:'13:00'}]);assert.deepEqual(events.map(e=>e.lanes),[2,2,2,1]);assert.deepEqual(events.map(e=>e.lane),[0,1,0,0]);
});
test('share roundtrip preserves skipped dates and rejects malformed/unbounded content',()=>{
 const p=plan(['its-16'],{excluded:['its-16-2026-10-28']});assert.deepEqual(parsePlan(decodeURIComponent(encodePlan(p).slice(6)),slots),p);for(const bad of ['{}','{"version":1}',JSON.stringify({...p,to:'2027-02-30'}),JSON.stringify({...p,selected:['<script>']}),JSON.stringify({...p,from:'2020-01-01'}),'a'.repeat(20001)])assert.throws(()=>parsePlan(bad,slots));
});

test('assembly suspension excludes only overlapping known Garching sessions, retaining source facts',()=>{
 const conflict=slots.find(s=>s.id==='its-16').occurrences.find(e=>e.date==='2026-10-28');
 assert.equal(conflict.status,'source-conflict');assert.equal(conflict.sourceStatus,'scheduled');assert.equal(conflict.start,'10:00');assert.match(conflict.conflictReason,/FVV/);
 const all=plan(slots.map(s=>s.id));const ics=exportICS(slots,all,true);
 assert.ok(!ics.includes('UID:its-16-2026-10-28@'));
 for(const slot of slots.filter(s=>s.course==='gdb'))for(const e of slot.occurrences.filter(e=>e.date==='2026-11-10'&&e.start<'11:30'&&e.end>'10:00')){assert.equal(e.status,['gdb-12','gdb-59'].includes(slot.id)?'cancelled':'source-conflict');assert.ok(!ics.includes('UID:'+e.id+'@'));}
 for(const unchanged of [{...conflict,status:'scheduled',room:'Unknown campus'}, {...conflict,status:'scheduled',start:'11:30',end:'12:30'}, {...conflict,status:'scheduled',start:'08:30',end:'10:00'}, {...conflict,status:'scheduled',date:'2026-11-04'}, {...conflict,status:'cancelled'}])assert.strictEqual(applyAssemblyException(unchanged),unchanged);
});

test('overlap groups retain every option and split adjacent sessions',async()=>{
 const {groupOverlapping}=await import('../src/model.ts');
 const events=[{id:'a',start:'10:00',end:'11:00'},{id:'b',start:'10:30',end:'12:00'},{id:'c',start:'11:00',end:'11:30'},{id:'d',start:'12:00',end:'13:00'}];
 const grouped=groupOverlapping(events);assert.deepEqual(grouped.map(g=>g.events.map(e=>e.id)),[['a','b','c'],['d']]);assert.equal(grouped[0].end,'12:00');assert.equal(grouped.flatMap(g=>g.events).length,events.length);
});


test('NumProg uses Moodle corrections, split groups and online options without cancelled groups',()=>{
 const num=slots.filter(s=>s.course==='num');assert.equal(num.length,20);
 const first=num.find(s=>s.id==='num-01').occurrences[0];
 assert.equal(first.start,'10:00');assert.equal(first.room,'00.13.054');
 assert.equal(num.find(s=>s.id==='num-02').occurrences[0].room,'03.09.012');
 for(const id of ['num-04b','num-10','num-17'])assert.ok(!num.some(s=>s.id===id));
 assert.equal(num.find(s=>s.id==='num-18a').occurrences[0].room,'Online');
 assert.equal(num.find(s=>s.id==='num-18b').occurrences[0].room,'00.08.055');
 assert.equal(num.find(s=>s.id==='num-online-16').occurrences[0].start,'16:00');
 for(const s of num)for(const e of s.occurrences)assert.equal(Number(e.end.slice(0,2))-Number(e.start.slice(0,2)),2);
 assert.equal(num.find(s=>s.id==='num-09').occurrences.find(e=>e.date==='2026-10-28').status,'source-conflict');
 const p=plan(['num-04a','num-18a','num-09','its-16']);assert.deepEqual(parsePlan(decodeURIComponent(encodePlan(p).slice(6)),slots),p);
 const ics=exportICS(slots,p);assert.match(ics,/NUM · Group 04a/);assert.match(ics,/LOCATION:Online/);assert.ok(!ics.includes('UID:num-09-2026-10-28@'));
});


test('official holiday calendar excludes every course and retains both break boundaries',()=>{
 const all=plan(slots.map(s=>s.id),{from:'2026-10-12',to:'2027-02-28'});
 const exported=new ICAL.Component(ICAL.parse(exportICS(slots,all))).getAllSubcomponents('vevent');
 for(const event of exported){const date=event.getFirstPropertyValue('dtstart').toString().slice(0,10);assert.equal(teachingFreeReason(date),undefined,date);}
 const fixture={...slots[0].occurrences[0],status:'scheduled'};
 for(const date of ['2026-10-03','2026-11-01','2026-12-03','2026-12-24','2026-12-31','2027-01-01','2027-01-06']){
  const blocked=applyHolidayException({...fixture,date});assert.equal(blocked.status,'source-conflict');assert.match(blocked.conflictReason,/No teaching/);assert.match(blocked.conflictSource,/251118/);
  assert.equal(activeOccurrences({...slots[0],occurrences:[blocked]},all).length,0);
 }
 for(const date of ['2026-12-02','2026-12-04','2026-12-23','2027-01-07','2027-02-05']){
  const event={...fixture,date};assert.strictEqual(applyHolidayException(event),event);
  assert.ok(slots.some(s=>activeOccurrences(s,all).some(e=>e.date===date)),date);
 }
 const gdb=slots.filter(s=>s.course==='gdb');
 assert.ok(gdb.some(s=>activeOccurrences(s,all).some(e=>e.date==='2026-12-23')));
 assert.ok(gdb.some(s=>activeOccurrences(s,all).some(e=>e.date==='2027-01-07')));
 const cancelled={...fixture,date:'2026-12-03',status:'cancelled'};assert.strictEqual(applyHolidayException(cancelled),cancelled);
});

test('course notices preserve history and remove closed groups from subsequent exports',()=>{
 for(const [id,previous,first] of [
  ['its-6','2026-11-23','2026-11-30'],['its-26','2026-11-19','2026-11-26'],
  ['its-17','2026-12-02','2026-12-09'],['gbs-645','2026-11-10','2026-11-17'],
  ['gbs-635','2026-11-13','2026-11-20'],
 ]){
  const group=slots.find(s=>s.id===id);
  assert.equal(group.occurrences.find(e=>e.date===previous).status,'scheduled');
  assert.equal(group.occurrences.find(e=>e.date===first).status,'cancelled');
  assert.doesNotMatch(exportICS([group],plan([id],{from:first})),/BEGIN:VEVENT/);
 }
 const replacement=slots.find(s=>s.id==='num-replacement-dec04');
 assert.equal(replacement.occurrences.length,1);
 assert.match(exportICS([replacement],plan([replacement.id])),/DTSTART:20261204T090000Z/);
});
