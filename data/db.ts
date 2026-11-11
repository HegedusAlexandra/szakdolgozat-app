   // csak olvasás, ez biztosítja hogy a fájl létezik, és nem lehet írni bele 
   // N11-ES KÖVETELMÉNY
   
   import Database from "better-sqlite3";
   export const db = new Database("data/procurement_tools_co.db",
     { readonly: true, fileMustExist: true });