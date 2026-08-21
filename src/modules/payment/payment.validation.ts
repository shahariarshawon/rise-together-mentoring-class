import z from "zod";

export const paymentSchema = z.object({
  userId: z.string().uuid(),
  amount: z.coerce.number().min(10, "Minimum number is 10 Taka"),
  customerName: z.string().min(3, "Minimum 3 character is required"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(11, "Minimum 11 character is required"),
  customerAddress: z.string().min(3, "Minimum 3 character is required"),
  customerCity: z.string(),
  customerPostCode: z.string(),
  customerCountry: z.string().min(3, "Minimum 3 character is required"),
});

export type PaymentSchemaType = z.infer<typeof paymentSchema>;
