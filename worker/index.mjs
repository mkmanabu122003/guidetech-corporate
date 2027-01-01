import redirects from "./redirects.txt";
import { createWorker } from "./site.mjs";

export default createWorker(redirects);
