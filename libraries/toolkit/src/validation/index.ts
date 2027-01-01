import type { TSchema } from 'typebox';
import Format from 'typebox/format';
import Schema, { type Validator } from 'typebox/schema';

/** Built-in TypeBox validators; time and date-time require a timezone. */
export const isDate = Format.IsDate;
export const isTime = (value: string): boolean => Format.IsTime(value);
export const isDateTime = (value: string): boolean => Format.IsDateTime(value);
export const isUuid = Format.IsUuid;
export const isEmail = Format.IsEmail;

/** Register before compiling: accelerated validators capture format functions. */
export function registerFormats(): void {
  Format.Set('date', isDate);
  Format.Set('time', isTime);
  Format.Set('date-time', isDateTime);
  Format.Set('uuid', isUuid);
  Format.Set('email', isEmail);
}

/** Validate without trimming, coercing, inserting defaults or removing properties. */
export function compileSchema(schema: TSchema): Validator {
  registerFormats();
  return Schema.Compile(schema);
}
