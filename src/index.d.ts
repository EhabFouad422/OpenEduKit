export type Locale = 'ar' | 'en';
export interface Question { id:string; prompt:string; options:string[]; answer:number }
export interface Lesson { locale:Locale; questions:Question[] }
export type Point = [number,number];
export function validateLesson(lesson:unknown):Lesson;
export function createSession(lesson:Lesson): { readonly state:{index:number;total:number;score:number;done:boolean;locale:Locale;question:Omit<Question,'answer'>|null}; answer(choice:number):{correct:boolean;answer:number}; reset():void };
export function evaluateTrace(reference:Point[],trace:Point[],options?:{tolerance?:number;samples?:number}):{score:number;matched:boolean};
