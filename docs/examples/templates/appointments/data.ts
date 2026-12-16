import { addDays, fromMinutes, getNowMinutes, getToday, getWeekday, startOfWeek, toMinutes } from './dates';

export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type Hue = 'blue' | 'green' | 'purple' | 'amber' | 'pink' | 'beryl';

export interface Service {
  id: string
  name: string
  description?: string
  duration: number
  price: number
  popular?: boolean
  online: boolean
  hue: Hue
}

export interface AddOn {
  id: string
  name: string
  description: string
  price: number
}

export interface Specialist {
  id: string
  name: string
  title?: string
  avatar?: string
  rating?: number
  reviews: number
  serviceIds: string[]
  workdays: number[]
}

export interface SpecialistCard extends Specialist {
  nextSlot?: { date: string, time: string }
  availability: Record<string, number>
}

export interface Slot {
  time: string
  free: boolean
}

export interface Client {
  name: string
  avatar?: string
  email?: string
  phone?: string
}

export interface Appointment {
  id: string
  client: Client
  serviceId: string
  serviceName: string
  hue: Hue
  date: string
  start: string
  duration: number
  notes?: string
  status: 'booked' | 'done'
}

export interface Break {
  id: string
  start: string
  end: string
}

export interface WorkingDay {
  weekday: number
  working: boolean
  start: string
  end: string
  breaks: Break[]
}

export interface WorkingHours {
  timeZone: string
  days: WorkingDay[]
}

export type TimeOffReason = 'vacation' | 'conference' | 'training' | 'personal' | 'sick';

export interface TimeOff {
  id: string
  start: string
  end: string
  reason: TimeOffReason
  note?: string
}

export interface BookingRequest {
  serviceId: string
  addOnIds: string[]
  specialistId: string
  date: string
  time: string
  name: string
  phone: string
  email: string
  notes: string
  reminder: string
}

export interface Booking extends BookingRequest {
  id: string
  code: string
  specialist?: Specialist
}

export const ANY_SPECIALIST = 'any';
export const STUDIO_ZONE = 'Europe/Berlin';

export const reasons: { value: TimeOffReason, label: string }[] = [
  { value: 'vacation', label: 'Vacation' },
  { value: 'conference', label: 'Conference' },
  { value: 'training', label: 'Training' },
  { value: 'personal', label: 'Personal' },
  { value: 'sick', label: 'Sick leave' },
];

export const timeZones = [
  { value: 'Pacific/Honolulu', label: 'Honolulu' },
  { value: 'America/Los_Angeles', label: 'Los Angeles' },
  { value: 'America/Denver', label: 'Denver' },
  { value: 'America/Chicago', label: 'Chicago' },
  { value: 'America/New_York', label: 'New York' },
  { value: 'America/Sao_Paulo', label: 'São Paulo' },
  { value: 'Atlantic/Reykjavik', label: 'Reykjavík' },
  { value: 'Europe/London', label: 'London' },
  { value: 'Europe/Lisbon', label: 'Lisbon' },
  { value: 'Europe/Berlin', label: 'Berlin' },
  { value: 'Europe/Paris', label: 'Paris' },
  { value: 'Europe/Stockholm', label: 'Stockholm' },
  { value: 'Europe/Athens', label: 'Athens' },
  { value: 'Europe/Istanbul', label: 'Istanbul' },
  { value: 'Asia/Dubai', label: 'Dubai' },
  { value: 'Asia/Karachi', label: 'Karachi' },
  { value: 'Asia/Kolkata', label: 'Kolkata' },
  { value: 'Asia/Bangkok', label: 'Bangkok' },
  { value: 'Asia/Singapore', label: 'Singapore' },
  { value: 'Asia/Shanghai', label: 'Shanghai' },
  { value: 'Asia/Tokyo', label: 'Tokyo' },
  { value: 'Australia/Sydney', label: 'Sydney' },
  { value: 'Pacific/Auckland', label: 'Auckland' },
];

export const addOns: AddOn[] = [
  { id: 'recording', name: 'Session recording', description: 'A video of the session within an hour after it ends.', price: 15 },
  { id: 'summary', name: 'Written summary', description: 'Key points and next steps, sent by email the same day.', price: 25 },
];

export const portrait = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='hsl(${hue} 60% 82%)'/><circle cx='32' cy='25' r='11' fill='hsl(${hue} 35% 42%)'/><path d='M12 64c1-13 9-21 20-21s19 8 20 21z' fill='hsl(${hue} 35% 42%)'/></svg>`)}`;

const hash = (text: string) => {
  let value = 2_166_136_261;
  for (const char of text) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 16_777_619);
  }
  return value >>> 0;
};

const baseServices: Service[] = [
  { id: 'portfolio', name: 'Portfolio review', description: 'A focused walk-through of your best work with concrete next steps.', duration: 45, price: 60, popular: true, online: true, hue: 'blue' },
  { id: 'career', name: 'Career consultation', description: 'Plan your next role, a salary conversation or a change of field.', duration: 60, price: 90, online: true, hue: 'green' },
  { id: 'strategy', name: 'Product strategy session', description: 'Shape a roadmap, sharpen positioning or pressure-test an idea.', duration: 90, price: 180, popular: true, online: false, hue: 'purple' },
  { id: 'language', name: 'Language lesson', description: 'Conversation practice in English, Spanish or German.', duration: 50, price: 40, online: true, hue: 'amber' },
  { id: 'interview', name: 'Interview practice', description: 'A mock interview with written feedback afterwards.', duration: 45, price: 70, online: true, hue: 'pink' },
  { id: 'writing', name: 'Writing feedback', description: 'Line edits and structure notes on up to ten pages.', duration: 30, price: 35, online: true, hue: 'beryl' },
];

const baseSpecialists: Specialist[] = [
  { id: 'maya', name: 'Maya Lindqvist', title: 'Design lead', avatar: portrait(210), rating: 4.9, reviews: 212, serviceIds: ['portfolio', 'strategy', 'career'], workdays: [0, 1, 2, 3, 4, 5] },
  { id: 'daniel', name: 'Daniel Okafor', title: 'Career coach', avatar: portrait(28), rating: 4.8, reviews: 168, serviceIds: ['career', 'interview', 'portfolio'], workdays: [0, 1, 2, 3, 4] },
  { id: 'sofia', name: 'Sofia Marchetti', title: 'Language tutor', avatar: portrait(330), rating: 5, reviews: 94, serviceIds: ['language', 'writing'], workdays: [0, 1, 2, 3, 4, 5] },
  { id: 'kenji', name: 'Kenji Watanabe', title: 'Product strategist', avatar: portrait(150), rating: 4.7, reviews: 131, serviceIds: ['strategy', 'career', 'interview'], workdays: [1, 2, 3, 4] },
  { id: 'amara', name: 'Amara Nwosu', title: 'Editor', rating: 4.9, reviews: 76, serviceIds: ['writing', 'language', 'portfolio', 'interview'], workdays: [0, 2, 4, 5] },
];

const hues: Hue[] = ['blue', 'green', 'purple', 'amber', 'pink', 'beryl'];

const stressServices = (): Service[] => {
  const longNames = [
    'Comprehensive end-to-end portfolio, case study and personal brand review with a written action plan for the next quarter',
    'Сессия по продуктовой стратегии и позиционированию',
    'استشارة مهنية مفصلة حول التخطيط الوظيفي',
    '作品集评审与职业发展咨询',
    'Supercalifragilisticexpialidociousportfolioreviewsessionwithoutanybreaks',
    'Q',
  ];

  return Array.from({ length: 200 }, (_, index) => {
    const base = baseServices[index % baseServices.length];
    const name = index < longNames.length ? longNames[index] : `${base.name} — extended format number ${index + 1} with a long descriptive title`;
    const description = index % 3 === 0 ? undefined : `${base.description} Includes preparation materials, a follow-up message and a shared document with every note taken during the session.`;
    return { ...base, id: `service-${index}`, name, description, duration: 15 + (index % 12) * 15, price: index === 1 ? 9_999_999 : base.price + index, popular: index % 7 === 0, hue: hues[index % hues.length] };
  });
};

const stressSpecialists = (services: Service[]): Specialist[] => {
  const serviceIds = services.map((service) => service.id);
  const names = [
    'Maximilian Alexander von Hohenberg-Lichtenstein III',
    'Анастасия Воробьёва',
    'محمد عبد الله الأحمد',
    '王小明',
    'Q',
    'Zoë Park 🌸',
  ];

  return names.map((name, index) => ({
    id: `specialist-${index}`,
    name,
    title: index === 0 ? 'Principal consultant for portfolio, product strategy, career and interview practice' : undefined,
    avatar: index % 2 === 0 ? undefined : portrait(index * 60),
    rating: index === 4 ? undefined : 4.5,
    reviews: index === 0 ? 9_999_999 : index * 3,
    serviceIds,
    workdays: [0, 1, 2, 3, 4, 5, 6],
  }));
};

const clients: Client[] = [
  { name: 'Olivia Bennett', avatar: portrait(12), email: 'olivia.bennett@example.com', phone: '+1 415 555 0142' },
  { name: 'Lucas Moreau', email: 'lucas@example.com' },
  { name: 'Hannah Kim', avatar: portrait(260), email: 'hannah.kim@example.com', phone: '+44 20 7946 0321' },
  { name: 'Mateo Rossi', avatar: portrait(95), email: 'mateo.rossi@example.com' },
  { name: 'Priya Raman', avatar: portrait(300), email: 'priya@example.com', phone: '+49 30 901820' },
  { name: 'Jonas Berg', email: 'jonas.berg@example.com' },
  { name: 'Elena Petrova', avatar: portrait(180), email: 'elena.petrova@example.com' },
  { name: 'Noah Fischer', avatar: portrait(45), email: 'noah@example.com' },
  { name: 'Aisha Rahman', email: 'aisha.rahman@example.com', phone: '+971 4 555 0199' },
  { name: 'Tomás Silva', avatar: portrait(120), email: 'tomas.silva@example.com' },
  { name: 'Grace Liu', avatar: portrait(340), email: 'grace.liu@example.com' },
  { name: 'Felix Wagner', email: 'felix.wagner@example.com' },
];

const notes = [
  'Wants feedback on two case studies before an interview on Friday.',
  'Prefers to talk in German if possible.',
  'Second session. Bring the notes from last time.',
  'Preparing a pitch for a seed round; deck attached by email.',
];

type Entry = [day: number, start: string, duration: number, client: number, service: string];

const weekPlan: Entry[] = [
  [0, '09:00', 45, 0, 'portfolio'],
  [0, '10:30', 90, 1, 'strategy'],
  [0, '14:00', 60, 2, 'career'],
  [0, '16:00', 45, 3, 'portfolio'],
  [1, '09:30', 60, 4, 'career'],
  [1, '11:00', 45, 5, 'portfolio'],
  [1, '13:30', 90, 6, 'strategy'],
  [1, '16:30', 45, 7, 'portfolio'],
  [2, '10:00', 45, 8, 'portfolio'],
  [2, '11:30', 60, 9, 'career'],
  [2, '15:00', 90, 10, 'strategy'],
  [3, '09:00', 90, 11, 'strategy'],
  [3, '11:00', 45, 0, 'portfolio'],
  [3, '13:00', 60, 1, 'career'],
  [3, '14:30', 45, 2, 'portfolio'],
  [3, '17:00', 45, 3, 'career'],
  [4, '10:00', 60, 4, 'career'],
  [4, '12:00', 45, 5, 'portfolio'],
  [4, '15:30', 90, 6, 'strategy'],
  [5, '11:00', 45, 7, 'portfolio'],
];

const isPast = (date: string, time: string) => {
  const today = getToday();
  if (date < today) return true;
  if (date > today) return false;
  return toMinutes(time) < getNowMinutes();
};

const buildAppointments = (): Appointment[] => {
  const weekStart = startOfWeek(getToday());
  const weeks = [-1, 0, 1, 2, 3];

  return weeks.flatMap((week) => weekPlan
    .filter((_, index) => week === 0 || hash(`${week}-${index}`) % 3 !== 0)
    .map(([day, start, duration, client, service], index) => {
      const date = addDays(weekStart, week * 7 + day);
      const status: Appointment['status'] = isPast(date, start) ? 'done' : 'booked';
      const details = baseServices.find((item) => item.id === service) ?? baseServices[0];
      return {
        id: `appointment-${week}-${index}`,
        client: clients[(client + week + 12) % clients.length],
        serviceId: service,
        serviceName: details.name,
        hue: details.hue,
        date,
        start,
        duration,
        notes: index % 4 === 0 ? notes[(index + week + 4) % notes.length] : undefined,
        status,
      };
    }));
};

const buildStressAppointments = (services: Service[]): Appointment[] => {
  const weekStart = startOfWeek(getToday());
  const names: Client[] = [
    { name: 'Анастасия Воробьёва-Длиннофамильная' },
    { name: 'محمد بن عبد الله الأحمد' },
    { name: '王小明' },
    { name: 'Q' },
    { name: 'Maximilian Alexander von Hohenberg-Lichtenstein III', email: 'maximilian.alexander.von.hohenberg.lichtenstein.the.third@extremely-long-subdomain.example.com' },
    { name: 'Zoë Park 🌸', avatar: portrait(330) },
    { name: 'Lee', avatar: portrait(90) },
  ];

  return Array.from({ length: 7 }, (_, day) => Array.from({ length: 12 }, (_, index) => {
    const start = fromMinutes(7 * 60 + index * 60 + (index % 3 === 1 ? -30 : 0));
    const service = services[(day * 12 + index) % services.length];
    const date = addDays(weekStart, day);
    return {
      id: `stress-${day}-${index}`,
      client: names[(day + index) % names.length],
      serviceId: service.id,
      serviceName: service.name,
      hue: service.hue,
      date,
      start,
      duration: 45 + (index % 4) * 30,
      notes: index % 2 === 0 ? 'Long note: the client asked to review every page of a 180-page portfolio, prepare questions in advance and keep the recording for later. 🎨🧭' : undefined,
      status: isPast(date, start) ? 'done' as const : 'booked' as const,
    };
  })).flat();
};

const defaultHours = (): WorkingHours => ({
  timeZone: STUDIO_ZONE,
  days: Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    working: weekday < 6,
    start: weekday === 5 ? '10:00' : '09:00',
    end: weekday === 5 ? '14:00' : '18:00',
    breaks: weekday < 4 ? [{ id: `break-${weekday}`, start: '13:00', end: '14:00' }] : [],
  })),
});

const emptyHours = (): WorkingHours => ({
  timeZone: STUDIO_ZONE,
  days: Array.from({ length: 7 }, (_, weekday) => ({ weekday, working: false, start: '09:00', end: '17:00', breaks: [] })),
});

const stressHours = (): WorkingHours => ({
  timeZone: 'Pacific/Auckland',
  days: Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    working: true,
    start: '06:00',
    end: '23:30',
    breaks: Array.from({ length: 4 }, (_, index) => ({ id: `break-${weekday}-${index}`, start: fromMinutes(8 * 60 + index * 180), end: fromMinutes(8 * 60 + index * 180 + 30) })),
  })),
});

const defaultTimeOff = (): TimeOff[] => {
  const today = getToday();
  return [
    { id: 'off-1', start: addDays(today, 18), end: addDays(today, 20), reason: 'conference', note: 'Design systems summit' },
    { id: 'off-2', start: addDays(today, 64), end: addDays(today, 77), reason: 'vacation' },
    { id: 'off-3', start: addDays(today, -40), end: addDays(today, -36), reason: 'training', note: 'Facilitation course' },
    { id: 'off-4', start: addDays(today, -120), end: addDays(today, -106), reason: 'vacation' },
  ];
};

const stressTimeOff = (): TimeOff[] => {
  const today = getToday();
  return Array.from({ length: 120 }, (_, index) => ({
    id: `off-${index}`,
    start: addDays(today, index * 6 - 300),
    end: addDays(today, index * 6 - 300 + (index % 5)),
    reason: reasons[index % reasons.length].value,
    note: index % 4 === 0 ? 'Annual retreat with a very long description that keeps going to test wrapping in the list — and a link https://example.com/very/long/path/without/any/breaks/at/all' : undefined,
  }));
};

const slotTimes = (stress: boolean) => {
  if (stress) return Array.from({ length: 60 }, (_, index) => fromMinutes(7 * 60 + index * 15));
  return Array.from({ length: 20 }, (_, index) => fromMinutes(9 * 60 + index * 30));
};

const freeCounts = [0, 0, 2, 3, 5, 7, 8, 10, 12, 14];

const buildSlots = (specialist: Specialist, date: string, stress: boolean): Slot[] => {
  const times = slotTimes(stress);
  const today = getToday();
  const working = specialist.workdays.includes(getWeekday(date)) && date >= today;

  if (!working) return times.map((time) => ({ time, free: false }));

  const count = stress ? 48 : freeCounts[hash(`${specialist.id}${date}`) % freeCounts.length];
  const ranked = [...times].sort((first, second) => hash(`${specialist.id}${date}${first}`) - hash(`${specialist.id}${date}${second}`));
  const free = new Set(ranked.slice(0, count));

  return times.map((time) => ({ time, free: free.has(time) && !isPast(date, time) }));
};

const mergeSlots = (lists: Slot[][]) => lists[0].map((slot, index) => ({ time: slot.time, free: lists.some((list) => list[index].free) }));

const describeSpecialist = (specialist: Specialist, stress: boolean): SpecialistCard => {
  const today = getToday();
  const availability: Record<string, number> = {};
  let nextSlot: SpecialistCard['nextSlot'];

  for (let offset = 0; offset < 70; offset += 1) {
    const date = addDays(today, offset);
    const free = buildSlots(specialist, date, stress).filter((slot) => slot.free);
    availability[date] = free.length;
    if (nextSlot === undefined && free.length > 0) nextSlot = { date, time: free[0].time };
  }

  return { ...specialist, availability, nextSlot };
};

interface Dataset {
  owner: Specialist
  services: Service[]
  specialists: Specialist[]
  appointments: Appointment[]
  hours: WorkingHours
  timeOff: TimeOff[]
}

const createDataset = (scenario: Scenario): Dataset => {
  if (scenario === 'stress') {
    const services = stressServices();
    const specialists = stressSpecialists(services);
    return { owner: specialists[0], services, specialists, appointments: buildStressAppointments(services), hours: stressHours(), timeOff: stressTimeOff() };
  }

  if (scenario === 'empty') return { owner: baseSpecialists[0], services: baseServices, specialists: [], appointments: [], hours: emptyHours(), timeOff: [] };

  return { owner: baseSpecialists[0], services: baseServices, specialists: baseSpecialists, appointments: buildAppointments(), hours: defaultHours(), timeOff: defaultTimeOff() };
};

const errorMessages: Record<string, string> = {
  services: 'We couldn’t load the services.',
  specialists: 'We couldn’t load the specialists.',
  slots: 'We couldn’t load the free times for this day.',
  booking: 'The booking didn’t go through. Nothing was charged.',
  reschedule: 'The new time couldn’t be saved.',
  cancel: 'The booking couldn’t be cancelled.',
  appointments: 'We couldn’t load your schedule.',
  update: 'The appointment couldn’t be updated.',
  hours: 'We couldn’t load your working hours.',
  saveHours: 'Your working hours weren’t saved.',
  timeOff: 'We couldn’t load your time off.',
  saveTimeOff: 'The time off wasn’t saved.',
};

export function createApi(scenario: Scenario) {
  const data = createDataset(scenario);
  const failed = new Set<string>();
  const stress = scenario === 'stress';

  const respond = <Result>(kind: string, produce: () => Result, delay = 450): Promise<Result> => {
    if (scenario === 'loading') return new Promise<Result>(() => undefined);

    return new Promise<Result>((resolve, reject) => {
      setTimeout(() => {
        if (scenario === 'error' && !failed.has(kind)) {
          failed.add(kind);
          reject(new Error(errorMessages[kind]));
          return;
        }
        resolve(produce());
      }, delay);
    });
  };

  const findSpecialist = (id: string) => [data.owner, ...data.specialists].find((specialist) => specialist.id === id);

  const forService = (serviceId: string) => data.specialists.filter((specialist) => specialist.serviceIds.includes(serviceId));

  const slotsFor = (serviceId: string, specialistId: string, date: string) => {
    const specialist = findSpecialist(specialistId);
    if (specialist !== undefined) return buildSlots(specialist, date, stress);
    const pool = forService(serviceId).map((item) => buildSlots(item, date, stress));
    if (pool.length === 0) return slotTimes(stress).map((time) => ({ time, free: false }));
    return mergeSlots(pool);
  };

  return {
    owner: data.owner,
    getServices: () => respond('services', () => data.services, 550),
    getSpecialists: (serviceId: string) => respond('specialists', () => forService(serviceId).map((specialist) => describeSpecialist(specialist, stress))),
    getSlots: (serviceId: string, specialistId: string, date: string) => respond('slots', () => slotsFor(serviceId, specialistId, date), 380),
    book: (request: BookingRequest) => respond('booking', () => {
      const assigned = request.specialistId === ANY_SPECIALIST
        ? forService(request.serviceId).find((specialist) => buildSlots(specialist, request.date, stress).some((slot) => slot.time === request.time && slot.free))
        : findSpecialist(request.specialistId);
      return { ...request, specialist: assigned, id: `booking-${Date.now()}`, code: `SL-${String(hash(request.email + request.time)).slice(0, 5).padStart(5, '0')}` };
    }, 900),
    reschedule: (booking: Booking, date: string, time: string) => respond('reschedule', () => ({ ...booking, date, time }), 700),
    cancel: (booking: Booking) => respond('cancel', () => booking, 700),
    getAppointments: () => respond('appointments', () => data.appointments, 600),
    updateAppointment: (appointment: Appointment) => respond('update', () => appointment, 500),
    getWorkingHours: () => respond('hours', () => data.hours, 500),
    saveWorkingHours: (hours: WorkingHours) => respond('saveHours', () => hours, 800),
    getTimeOff: () => respond('timeOff', () => data.timeOff, 520),
    saveTimeOff: (entry: TimeOff) => respond('saveTimeOff', () => entry, 700),
  };
}

export type Api = ReturnType<typeof createApi>;

export const findService = (services: Service[], id: string) => services.find((service) => service.id === id);
