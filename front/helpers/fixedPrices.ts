/** Rango de precios del filtro lateral de la tienda. */
export interface PriceRange {
    id: number;
    name: string;
}

export const prices: PriceRange[] = [
    {
        id: 0,
        name: 'Todos'
    },
    {
        id: 1,
        name: '$1 – $19'
    },
    {
        id: 2,
        name: '$20 – $39'
    },
    {
        id: 3,
        name: '$40 – $59'
    },
    {
        id: 4,
        name: '$60 – $79'
    },
    {
        id: 5,
        name: 'Más de $80'
    }
]
