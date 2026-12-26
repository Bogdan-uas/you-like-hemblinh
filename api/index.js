import { createApi } from "../server/app.js";

const { handle } = createApi();

export default { fetch: handle };
