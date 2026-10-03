import {env} from "cloudflare:workers";
export function db(){if(!env.DB)throw new Error("Asset storage is unavailable");return env.DB;}
export function bucket(){if(!env.BUCKET)throw new Error("Photo storage is unavailable");return env.BUCKET;}
