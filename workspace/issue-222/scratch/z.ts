import { z } from "zod";
console.log(JSON.stringify(z.toJSONSchema(z.object({ to: z.string(), message: z.string() }))));
console.log(JSON.stringify(z.toJSONSchema(z.object({}))));
