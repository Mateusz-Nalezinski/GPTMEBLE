/** Explicit runtime authoring API. Base hardware/project schema versions remain frozen. */
export const HARDWARE_AUTHORING_API_VERSION="1.0.0";
export {authoringSchema,hardwareBundleSchema,parseDefinition,AuthoringError,AUTHORING_LIMITS} from "./schema";
export type {HardwareDefinition,HardwareBundle,AuthoringIssue} from "./schema";
export {compileDefinition,definitionSchema,templateParameters,fingerprint,canonicalDefinition} from "./compiler";
export {resolveAuthored,resolveAuthoredProject} from "./resolve";
export {validateDocument,parseDocument,documentValue,getHardwareBundle,acceptDefinition,localDefinitions} from "./document";
export {hardwareAiContract} from "./contract";
export {matrixScrewLibrary,getMatrixScrew} from "../screws/matrix";
