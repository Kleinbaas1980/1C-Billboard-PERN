INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-001-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-001' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-001-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-001' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-002-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-002' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-002-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-002' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-003-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-003' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-003-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-003' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-004-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-004' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-004-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-004' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-005-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-005' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-005-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-005' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-006-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-006' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-006-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-006' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-007-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-007' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-007-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-007' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-008-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-008' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-008-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-008' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-009-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-009' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-009-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-009' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-010-overview',id,'DEMO sample — Billboard overview.png','image/png' FROM assets WHERE id='DEMO-BB-010' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
--> statement-breakpoint
INSERT INTO photos(id,asset_id,name,type) SELECT 'demo-photo-010-detail',id,'DEMO sample — Maintenance detail.png','image/png' FROM assets WHERE id='DEMO-BB-010' AND deleted_at IS NULL AND json_extract(data,'$.demo')=1 ON CONFLICT(id) DO NOTHING;
