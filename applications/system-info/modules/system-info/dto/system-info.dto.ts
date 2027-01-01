import Type from 'typebox';
// Diagnostics are runtime observations, not persisted entities: standalone DTOs.
export const InfoItemDtoSchema = Type.Object({label: Type.String(), value: Type.String(), mono: Type.Optional(Type.Boolean())});
export type InfoItem = Type.Static<typeof InfoItemDtoSchema>;
export const InfoSectionDtoSchema = Type.Object({title: Type.String(), note: Type.Optional(Type.String()), items: Type.Array(InfoItemDtoSchema)});
export type InfoSection = Type.Static<typeof InfoSectionDtoSchema>;
export const SystemInformationDtoSchema = Type.Object({generatedAt: Type.String(), frameworkVersion: Type.String(), databaseName: Type.String(), sections: Type.Array(InfoSectionDtoSchema)});
export type SystemInformation = Type.Static<typeof SystemInformationDtoSchema>;
export const PackageManifestDtoSchema = Type.Object({name: Type.Optional(Type.String()), version: Type.Optional(Type.String()), repository: Type.Optional(Type.Union([Type.String(), Type.Object({url: Type.Optional(Type.String())})]))});
export type PackageManifest = Type.Static<typeof PackageManifestDtoSchema>;
export const LockInformationDtoSchema = Type.Object({path: Type.String(), kind: Type.Union([Type.Literal('Development'), Type.Literal('Production')]), modifiedAt: Type.String(), size: Type.Number(), contents: Type.String(), pid: Type.Optional(Type.Number())});
export type LockInformation = Type.Static<typeof LockInformationDtoSchema>;
export const LockContentsDtoSchema = Type.Object({pid: Type.Optional(Type.Number())});
export type LockContents = Type.Static<typeof LockContentsDtoSchema>;
export const ProcessInformationDtoSchema = Type.Record(Type.String(), Type.Unknown());
export type ProcessInformation = Type.Static<typeof ProcessInformationDtoSchema>;
