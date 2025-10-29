export interface Coach {
    id: number;
    name: string;
    photo: string;
    role: string;
}

export const coaches: Coach[] = [
    {
        id: 1,
        name: 'David Chen',
        photo: 'https://i.imgur.com/vXOe5a0.png',
        role: 'Head Coach, U15s'
    },
    {
        id: 2,
        name: 'Maria Rodriguez',
        photo: 'https://i.imgur.com/nCbqGnE.png',
        role: 'Assistant Coach, U12s'
    },
    {
        id: 3,
        name: 'John Smith',
        photo: 'https://i.imgur.com/I2hKOuH.png',
        role: 'Goalkeeping Coach'
    }
];
