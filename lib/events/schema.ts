import { z } from "zod";

const CountrySchema = z.object({
  id: z.number(),
  name: z.string(),
});

const CitySchema = z.object({
  id: z.number(),
  name: z.string(),
  country: CountrySchema,
});

const ZoneSchema = z.object({
  id: z.number(),
  name: z.string(),
  city: CitySchema,
});

export const EventSchema = z.object({
  id: z.string(),
  type: z.enum(["dinner", "drink", "run"]),
  date: z.string().datetime(),
  zone: ZoneSchema,
  booked: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
  status: z.enum(["past", "live", "upcoming"]),
});

export const EventsResponseSchema = z.array(EventSchema);

export type Country = z.infer<typeof CountrySchema>;
export type City = z.infer<typeof CitySchema>;
export type Zone = z.infer<typeof ZoneSchema>;
export type Event = z.infer<typeof EventSchema>;
export type EventType = Event["type"];
export type EventStatus = Event["status"];
