const shelves = [];
const listeners = new Set();

const announce = () => listeners.forEach((listener) => listener());

export const topShelf = () => shelves[shelves.length - 1] ?? null;

export const addShelf = (node) => {
    shelves.push(node);
    announce();
    return () => {
        shelves.splice(shelves.indexOf(node), 1);
        announce();
    };
};

export const onShelfChange = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
