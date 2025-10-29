export interface ScheduleItem {
    id: number;
    team: string;
    date: string;
    time: string;
    imageUrl: string;
}

export const defaultSchedule: ScheduleItem[] = [
    {
        id: 1,
        team: 'Match vs. Team Phoenix',
        date: '2024-09-15',
        time: '14:00',
        imageUrl: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 2,
        team: 'Training Session: Passing Drills',
        date: '2024-09-22',
        time: '10:30',
        imageUrl: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=800&q=80',
    },
];
