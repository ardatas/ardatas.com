import type { Occurrence, Slot } from './model';

// Course notices supplement the weekly tables. Keep earlier meetings and saved IDs.
const closures: Record<string, [firstDate: string, note: string]> = {
  'its-6': ['2026-11-30', 'Group 6 closed. Participants may attend any other tutorial.'],
  'its-26': ['2026-11-26', 'Group 26 closed. Attend group 27 at the same time in 02.07.023.'],
  'its-17': ['2026-12-09', 'Group 17 closed. Attend group 16 at the same time in 01.13.007.'],
  'gbs-645': ['2026-11-17', 'Di-1200-C merged into Di-1200-E in 00.13.009A.'],
  'gbs-635': ['2026-11-20', 'Fr-1200-A merged into Fr-1200-C in 00.11.038.'],
};

const cancellations: Record<string, string[]> = {
  'gdb-12': ['2026-11-10'],
  'gdb-59': ['2026-11-10'],
  'gdb-26': ['2026-11-11', '2026-11-18'],
  'gdb-41': ['2026-11-12', '2026-11-19'],
  'num-05': ['2026-11-10'],
  'num-18a': ['2026-10-29'],
  'num-online-16': ['2026-11-26'],
};

export function applyTutorialAnnouncement(slot: Slot): Slot {
  const closure = closures[slot.id];
  const dates = cancellations[slot.id] ?? [];
  const tutorChanged = slot.id === 'gbs-648';
  if (!closure && !dates.length && !tutorChanged) return slot;

  const notes = [slot.note];
  if (closure) notes.push('From ' + closure[0] + ': ' + closure[1]);
  if (dates.length) notes.push('Cancelled on ' + dates.join(', ') + '.');
  if (tutorChanged) notes.push('Henry Jakob Meyran teaches this group from 18 November.');
  if (slot.id === 'num-online-16') notes.push('On 29 October the start moved to 16:30. The announcement did not specify a new end time.');

  const occurrences = slot.occurrences.map(event => {
    if ((closure && event.date >= closure[0]) || dates.includes(event.date)) return {...event, status: 'cancelled'};
    if (tutorChanged && event.date >= '2026-11-18') return {...event, tutor: 'Henry Jakob Meyran'};
    if (slot.id === 'num-online-16' && event.date === '2026-10-29') return {...event, start: '16:30'};
    return event;
  });
  return {...slot, closedFrom: closure?.[0], checkedAt: '2026-12-04', note: notes.join(' '), occurrences};
}

const forum = 'https://www.moodle.tum.de/mod/forum/discuss.php?d=';
const fridayId = 'num-friday-08';
const friday = {start: '08:00', end: '10:00', tutor: 'Mohamed Aziz Issaoui', room: 'Not published'};
const replacement: Occurrence = {
  id: 'num-replacement-2026-12-04', date: '2026-12-04', start: '10:00', end: '12:00',
  tutor: 'Luis Gall', room: 'Online', status: 'scheduled', source: forum + '639429',
};
export const announcedTutorials: Slot[] = [
  {id: fridayId, course: 'num', kind: 'Tutorial', label: 'Friday 08:00', source: forum + '639167',
    checkedAt: '2026-12-04', note: 'Only the dates explicitly mentioned in the course announcements are listed.',
    occurrences: [
      {...friday, id: fridayId + '-2026-10-23', date: '2026-10-23', status: 'cancelled', source: forum + '630125'},
      {...friday, id: fridayId + '-2026-11-27', date: '2026-11-27', status: 'scheduled', source: forum + '639167'},
    ]},
  {id: 'num-replacement-dec04', course: 'num', kind: 'Tutorial', label: 'Dies Academicus replacement',
    source: replacement.source, checkedAt: '2026-12-04', note: 'One online session on 4 December. The joining link is on Moodle.',
    occurrences: [replacement]},
];
