import data from "../../benchmarks/cases.v1.json";
import { suiteSchema } from "./schema";
export const benchmarkSuite = suiteSchema.parse(data);
