import {sql} from "drizzle-orm";
import {sqliteTable,text,uniqueIndex} from "drizzle-orm/sqlite-core";
export const assets=sqliteTable("assets",{id:text("id").primaryKey(),data:text("data").notNull(),updated:text("updated").notNull(),deletedAt:text("deleted_at")});
export const photos=sqliteTable("photos",{id:text("id").primaryKey(),assetId:text("asset_id").notNull(),name:text("name").notNull(),type:text("type").notNull()});
export const members=sqliteTable('members',{email:text('email').primaryKey(),name:text('name').notNull(),role:text('role').notNull(),userId:text('user_id')});

export const deletionRequests=sqliteTable("deletion_requests",{id:text("id").primaryKey(),assetId:text("asset_id").notNull(),requestedBy:text("requested_by").notNull(),requesterName:text("requester_name").notNull(),reason:text("reason").notNull(),status:text("status").notNull().default("pending"),createdAt:text("created_at").notNull(),reviewedBy:text("reviewed_by"),reviewedAt:text("reviewed_at")},t=>[uniqueIndex("one_pending_deletion_per_asset").on(t.assetId).where(sql`${t.status} = 'pending'`)]);
export const uploadPasswords=sqliteTable('upload_passwords',{email:text('email').primaryKey(),salt:text('salt').notNull(),hash:text('hash').notNull(),version:text('version').notNull()});
export const uploadUnlocks=sqliteTable('upload_unlocks',{token:text('token').primaryKey(),email:text('email').notNull(),assetId:text('asset_id').notNull(),version:text('version').notNull(),expires:text('expires').notNull()});
export const uploadAttempts=sqliteTable('upload_attempts',{email:text('email').primaryKey(),window:text('window').notNull(),count:text('count').notNull()});
