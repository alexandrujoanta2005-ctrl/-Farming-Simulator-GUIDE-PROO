import { z } from "zod";

export const feedbackSchema = z.object({ kind: z.enum(["sugestie", "problema", "altele"]), body: z.string().trim().min(1, "Scrie un mesaj.").max(4000, "Mesajul poate avea cel mult 4000 de caractere.") });
export const privateMessageSchema = z.object({ recipientId: z.string().uuid(), body: z.string().trim().min(1, "Scrie un mesaj.").max(4000) });
export const accountActionSchema = z.object({ userId: z.string().uuid(), action: z.enum(["promote", "demote", "suspend", "reactivate", "delete"]) });
export function canManageAccount(actorId: string, targetId: string, primaryAdmin: boolean) { return actorId !== targetId && !primaryAdmin; }
export const machineSlugs = ["tractoare-mici", "tractoare-medii", "tractoare-mari", "combine", "remorci", "masini-furaje", "cartofi-sfecla", "manipulatoare-telescopice", "incarcatoare-compacte", "stivuitoare", "transport", "plantatoare", "discuri", "grapa", "fertilizare", "pulverizatoare", "imprastiatoare", "intretinere-culturi", "cositoare", "utilaje-fan", "balotare", "infasurare", "silvicultura", "echipamente-animale", "cultivatoare", "semanatori", "pluguri", "incarcatoare"];
export function isMachineSlug(slug: string | undefined) { return !!slug && machineSlugs.includes(slug); }