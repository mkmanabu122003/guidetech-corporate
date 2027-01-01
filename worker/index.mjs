import redirects from "../public/_redirects";
import { createWorker } from "./site.mjs";

export default createWorker(redirects);
