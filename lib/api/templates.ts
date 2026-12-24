import { request } from "./client";
import { array, boolean, literal, object, string } from "./decode";

/** GET /templates/ */
export const listTemplates = () =>
  request("/templates/", object({ templates: array(object({ slug: string, studio: literal("photo", "ad"), name: string, pro: boolean })) }));
