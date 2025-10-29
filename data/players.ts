export interface Player {
    id: number;
    name: string;
    photo: string;
    position: string;
    age: number;
    stats: { label: string; value: string }[];
    recentPerformance: { id: number; opponent: string; score: string; performance: string }[];
}

export const players: Player[] = [
    {
        id: 1,
        name: 'Alex Morgan',
        photo: 'https://i.imgur.com/3f8wFq3.png',
        position: 'Forward',
        age: 14,
        stats: [
            { label: 'Goals', value: '18' },
            { label: 'Assists', value: '12' },
            { label: 'Pace', value: '92' },
            { label: 'Shooting', value: '88' },
            { label: 'Dribbling', value: '85' },
            { label: 'Physical', value: '78' },
        ],
        recentPerformance: [
            { id: 1, opponent: 'Team Phoenix', score: '3-1 W', performance: '2 Goals' },
            { id: 2, opponent: 'FC Dragons', score: '2-2 D', performance: '1 Assist' },
            { id: 3, opponent: 'Lions United', score: '4-0 W', performance: '1 Goal, 1 Assist' },
        ]
    },
    {
        id: 2,
        name: 'Leo Martinez',
        photo: 'https://i.imgur.com/sW40N0c.png',
        position: 'Midfielder',
        age: 13,
        stats: [
            { label: 'Assists', value: '20' },
            { label: 'Passing', value: '94' },
            { label: 'Vision', value: '91' },
            { label: 'Stamina', value: '89' },
            { label: 'VMA', value: '17' },
            { label: 'Control', value: '88' },
        ],
        recentPerformance: [
            { id: 4, opponent: 'Team Phoenix', score: '3-1 W', performance: '2 Assists' },
            { id: 5, opponent: 'FC Dragons', score: '2-2 D', performance: '1 Assist' },
            { id: 6, opponent: 'Sharks FC', score: '1-2 L', performance: 'Good effort' },
        ]
    },
    {
        id: 3,
        name: 'Samira Khan',
        photo: 'https://i.imgur.com/s6n5UaJ.png',
        position: 'Defender',
        age: 15,
        stats: [
            { label: 'Tackles', value: '92' },
            { label: 'Marking', value: '88' },
            { label: 'Strength', value: '85' },
            { label: 'Heading', value: '82' },
            { label: 'Pace', value: '80' },
            { label: 'Intercept', value: '89' },
        ],
        recentPerformance: [
            { id: 7, opponent: 'Lions United', score: '4-0 W', performance: 'Solid defense' },
            { id: 8, opponent: 'City Rovers', score: '1-0 W', performance: 'Clean Sheet' },
            { id: 9, opponent: 'FC Dragons', score: '2-2 D', performance: 'Key tackles' },
        ]
    },
    {
        id: 4,
        name: 'Ben Carter',
        photo: 'https://i.imgur.com/Y32m533.png',
        position: 'Goalkeeper',
        age: 14,
        stats: [
            { label: 'Saves', value: '90' },
            { label: 'Reflexes', value: '93' },
            { label: 'Handling', value: '87' },
            { label: 'Kicking', value: '78' },
            { label: 'Positioning', value: '89' },
            { label: 'Diving', value: '91' },
        ],
        recentPerformance: [
            { id: 10, opponent: 'City Rovers', score: '1-0 W', performance: 'Clean Sheet' },
            { id: 11, opponent: 'Team Phoenix', score: '3-1 W', performance: '5 Saves' },
            { id: 12, opponent: 'Sharks FC', score: '1-2 L', performance: 'Penalty Save' },
        ]
    },
];