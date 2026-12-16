import { z } from "zod";

export const virtualGuardingEnquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().min(7, "Enter your phone number.").max(30),
  location: z.string().trim().min(2, "Enter your city and province.").max(120),
  property: z.string().trim().min(2, "Tell us what type of property you need protected.").max(120),
  notes: z.string().trim().max(800, "Use 800 characters or fewer."),
});

export function virtualGuardingContactData(data: z.infer<typeof virtualGuardingEnquirySchema>) {
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    service: "Virtual Guarding / Guard Alternative",
    message: `Virtual guarding enquiry from /virtual-guarding.\nLocation: ${data.location}\nProperty: ${data.property}${data.notes ? `\nSecurity concerns: ${data.notes}` : ""}`,
  };
}