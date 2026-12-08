import { request } from "./client";
import { type Infer, array, literal, object, string } from "./decode";

const faqDecoder = object({
  category: literal("Getting started", "Generation", "Billing", "Exports", "Account"),
  question: string,
  answer: string,
});

const helpDecoder = object({ support_email: string, faqs: array(faqDecoder) });
export type Help = Infer<typeof helpDecoder>;
export type Faq = Infer<typeof faqDecoder>;

const termsDecoder = object({
  last_updated: string,
  contact_email: string,
  sections: array(object({ title: string, body: string })),
});
export type Terms = Infer<typeof termsDecoder>;

/** GET /about/help (public) */
export const getHelp = () => request("/about/help", helpDecoder, { auth: false });

/** GET /about/terms (public) */
export const getTerms = () => request("/about/terms", termsDecoder, { auth: false });
