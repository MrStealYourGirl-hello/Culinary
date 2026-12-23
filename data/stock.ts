export type Item = {
    id: number;
    name: string;
    emoji: string;
    category: string;
    quantity: number;
    price: number;
    image? : string;
};

export const stock: Item[] = [
    { id: 1, name: "Basmati Rice (1 plate)", emoji: "🍚", category: "Meal", quantity: 25, price: 2400},
    { id: 2, name: "Chicken Breast (5kg)", emoji: "🍗", category: "Meat", quantity: 4, price: 3500},
    { id: 3, name: "Greek Youghurt (5L)", emoji: "🥛", category: "Dairy", quantity: 0, price: 5000},
    { id: 4, name: "Spring Rolls (pieces)", emoji: "🌯", category: "Snacks", quantity: 40, price: 1200},
];