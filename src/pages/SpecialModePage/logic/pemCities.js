export const PEM_SMALL_CITIES = ["Rio de Janeiro", "Berlin", "Kraków", "Stockholm", "Sydney", "Montreal", "Oslo", "Singapore", "Bangkok", "Porto", "Hong Kong", "Warsaw"];

export const PEM_BIG_CITIES = ["Cologne", "Katowice", "Dallas", "Melbourne", "Chengdu", "Los Angeles", "Hamburg", "Seoul"];

export const GPL_CITIES = ["Stockholm", "Katowice", "Aarhus", "Odense", "Antwerp", "Rotterdam", "Utrecht", "Milan"];

export const PEM_OFFICIAL_CITIES = [...new Set(["Cologne", "Katowice", "Stockholm", "Berlin", "Rio de Janeiro", ...PEM_SMALL_CITIES, ...PEM_BIG_CITIES, ...GPL_CITIES])];
