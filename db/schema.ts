import {sqliteTable,text} from "drizzle-orm/sqlite-core";
export const assets=sqliteTable("assets",{id:text("id").primaryKey(),data:text("data").notNull(),updated:text("updated").notNull()});
export const photos=sqliteTable("photos",{id:text("id").primaryKey(),assetId:text("asset_id").notNull(),name:text("name").notNull(),type:text("type").notNull()});
export const members=sqliteTable('members',{email:text('email').primaryKey(),name:text('name').notNull(),role:text('role').notNull(),userId:text('user_id')});
