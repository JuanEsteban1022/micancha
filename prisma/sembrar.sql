-- Datos iniciales del piloto (HU-001b R2/R7: la cuenta y el complejo se crean por fuera de la app).
-- Idempotente: se puede ejecutar varias veces sin duplicar nada.
-- Uso: npm run db:sembrar  (base principal, DIRECT_URL)
INSERT INTO "Complejo" ("id", "nombre", "slug")
VALUES (gen_random_uuid()::text, 'Canchas El Potrero', 'canchas-el-potrero')
ON CONFLICT ("slug") DO NOTHING;
