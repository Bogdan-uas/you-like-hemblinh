const MOST = 5;

const timeOf = (record) => Date.parse(record?.finishedAt ?? "") || 0;

const light = ({ event, type, number, city, host, officialHost, finishedAt, results }) => ({
    event,
    type,
    number,
    city,
    host,
    officialHost,
    finishedAt,
    results: { winner: { id: results.winner.id } },
});

export const addRecent = (list, record) => {
    if (record?.results?.winner?.id == null || (list.length === MOST && timeOf(record) <= timeOf(list.at(-1)))) return list;
    return [...list, light(record)].sort((a, b) => timeOf(b) - timeOf(a)).slice(0, MOST);
};
