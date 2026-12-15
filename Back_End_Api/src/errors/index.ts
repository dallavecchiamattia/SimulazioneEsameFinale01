import { validationHandler } from './validation-error';
import { genericErrorHandler } from "./generic";
import { notFoundHandler } from "./not-found.error";
import { forbiddenHandler } from "./forbidden.error";

export const errorHandlers = [validationHandler, notFoundHandler, forbiddenHandler, genericErrorHandler];
