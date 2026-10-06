import { defineSection } from "./defineSection";

/*
 * Ключи name/phone/message совпадают с тем, что бэкенд кладёт
 * в details[].message при VALIDATION_FAILED.
 */
export const validation = defineSection({
  hy: {
    tooLong: "Չափազանց երկար",
    name: "Նշեք ձեր անունը",
    email: "Նշեք վավեր էլ. փոստի հասցե",
    phone: "Նշեք վավեր հեռախոսահամար, օրինակ՝ +374 77 123 456",
    message: "Հաղորդագրությունը չափազանց երկար է",
  },
});
